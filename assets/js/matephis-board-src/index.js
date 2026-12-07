/**
 * Matephis Board (/board/) — Entry point.
 */

import { HistoryStack } from './ink/history.js';
import { MAX_SCALE, MIN_SCALE, clamp } from './ink/geometry.js';
import { InkSurface } from './ink/surface.js';
import { InputController } from './ink/input.js';
import { LassoController } from './ink/lasso.js';
import { BoardScene } from './model/scene.js';
import { BoardStorage } from './model/storage.js';
import { BoardToolbar } from './ui/toolbar.js';
import { OptionsMenu } from './ui/options.js';
import { FutureMenus, loadPresets } from './ui/future-menus.js';
import { PinnedStrip } from './ui/pinned-strip.js';
import { PerfHud } from './ui/perf-hud.js';
import { QuickMenu } from './ui/quick-menu.js';
import { BoardOverlay } from './ui/overlay.js';
import { EngineLoader } from './ui/engine-loader.js';
import { ConnectorManager } from './ui/connectors.js';
import { ExercisePicker } from './ui/exercise-picker.js';
import { WidgetManager } from './ui/widgets.js';
import { WidgetPictureCache } from './ui/widget-pictures.js';
import { downloadPageSVG } from './export/svg-export.js';
import { installTooltips } from '../matephis-ui/tooltip.js';

async function initMatephisBoard() {
    const root = document.getElementById('matephis-board');
    if (!root) return;
    installTooltips(root); // mp-tooltip for the board's title= attributes (#99)

    const canvasHost = root.querySelector('.board-stage');
    const storage = new BoardStorage();
    const savedSettings = storage.loadSettings();

    const rect = canvasHost.getBoundingClientRect();
    const scene = new BoardScene(rect.width || window.innerWidth, rect.height || window.innerHeight, savedSettings);

    // Independent Undo/Redo history per page
    const pageHistories = new Map();
    const getCurrentHistory = () => {
        const pid = scene.currentPage.id;
        if (!pageHistories.has(pid)) {
            pageHistories.set(pid, new HistoryStack(150));
        }
        return pageHistories.get(pid);
    };
    const historyProxy = {
        get canUndo() { return getCurrentHistory().canUndo; },
        get canRedo() { return getCurrentHistory().canRedo; },
        push(cmd) { getCurrentHistory().push(cmd); },
        undo(target = scene.currentPage) { return getCurrentHistory().undo(target); },
        redo(target = scene.currentPage) { return getCurrentHistory().redo(target); },
        clearAll() { pageHistories.clear(); },
        clearOtherPages(keepId) {
            for (const pid of Array.from(pageHistories.keys())) {
                if (pid !== keepId) pageHistories.delete(pid);
            }
        },
    };

    const getTheme = () => (document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');

    const overlay = new BoardOverlay(canvasHost);
    const engineLoader = new EngineLoader();

    let perfHud = null;
    let pinnedStrip = null;
    let toolbar = null;
    let lasso = null;
    let optionsMenu = null;
    let futureMenus = null;
    let quickMenu = null;
    let connectorManager = null;
    let widgetManager = null;
    let inputController = null;
    let lastDismissAt = 0;
    let zoomAnimTarget = null;
    let boardLoaded = false;
    let syncPictureNeeds = () => {}; // set once the picture cache exists

    const scheduleSaveSafe = (delayMs) => {
        if (!boardLoaded) return;
        storage.scheduleSave(scene, delayMs);
    };
    const saveBoardNowSafe = () => {
        if (!boardLoaded) return;
        storage.saveBoardNow(scene);
    };

    const applyTheme = (nextTheme) => {
        const theme = nextTheme === 'dark' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', theme);
        try { localStorage.setItem('matephis_theme', theme); } catch (_) { /* ignore */ }
        window.dispatchEvent(new CustomEvent('matephis-theme-change', { detail: { theme } }));
        surface.setTheme(theme);
        if (connectorManager) connectorManager.setTheme(theme);
        if (widgetManager) widgetManager.setTheme(theme);
        if (pinnedStrip) pinnedStrip.render();
        if (toolbar) toolbar.render();
        if (optionsMenu) optionsMenu.syncFromState();
    };

    const syncUI = () => {
        if (toolbar) {
            toolbar.setHistoryState(historyProxy.canUndo, historyProxy.canRedo);
            toolbar.setPageState(scene.currentPageIndex, scene.pageCount);
            toolbar.updateFootprint(scene.getFootprint());
            toolbar.updateZoom(scene.camera);
            toolbar.setOverviewActive(surface.overviewMode);
        }
        if (optionsMenu) optionsMenu.syncFromState();
        if (perfHud) perfHud.refreshSceneStats(surface.dpr);
    };

    const switchToPage = (targetIndex, targetCamera = null) => {
        if (inputController) inputController.cancelActive();
        surface.cancelCameraMotion();
        if (surface.overviewMode) {
            surface.overviewMode = false;
            surface.savedCamera = null;
            overlay.setOverviewMode(false);
        }
        const changed = scene.goToPage(targetIndex);
        if (targetCamera) {
            scene.camera.x = targetCamera.x;
            scene.camera.y = targetCamera.y;
            scene.camera.scale = targetCamera.scale;
        }
        if (changed || targetCamera) {
            if (lasso) lasso.clearSelection();
            if (connectorManager) connectorManager.clearSelection();
            if (widgetManager) widgetManager.clearSelection();
            surface.renderCommittedNow();
            surface.renderActiveNow();
            if (connectorManager) connectorManager.syncFromScene();
            if (widgetManager) widgetManager.syncFromScene();
            if (pinnedStrip) pinnedStrip.render();
            syncUI();
            scheduleSaveSafe(400);
            engineLoader.ensureForPage(scene.currentPage);
            syncPictureNeeds();
        }
    };

    const surface = new InkSurface(canvasHost, {
        scene,
        overlay,
        onPerfSample: ({ committedRedrawMs }) => {
            if (perfHud) perfHud.recordCommittedRedraw(committedRedrawMs);
        },
        onCameraChange: (cam) => {
            if (toolbar) toolbar.updateZoom(cam);
            scheduleSaveSafe(500);
        },
    });

    lasso = new LassoController({
        scene,
        history: historyProxy,
        surface,
        onSceneMutated: () => {
            if (pinnedStrip) pinnedStrip.syncIfShowingPage(scene.currentPage.id);
            syncUI();
            storage.scheduleSave(scene);
        },
        onSelectionChange: (count) => {
            if (toolbar) toolbar.setLassoSelectionCount(count);
        },
    });

    widgetManager = new WidgetManager(overlay, {
        scene,
        history: historyProxy,
        surface,
        engineLoader,
        getTheme,
        onSceneMutated: () => {
            if (pinnedStrip) pinnedStrip.syncIfShowingPage(scene.currentPage.id);
            syncUI();
            storage.scheduleSave(scene);
        },
        onWidgetVisualChange: (widget) => widgetPictures.touch(widget),
        onEditWidget: (widget) => {
            if (!futureMenus || !toolbar) return;
            optionsMenu.hide();
            toolbar.closeTrays();
            const name = futureMenus.openEditor(widget);
            toolbar.setActiveFuturePopover(name);
            toolbar.anchorPopover(name ? futureMenus.popovers[name] : null, name);
        },
    });

    const exercisePicker = new ExercisePicker({
        baseurl: engineLoader.baseurl,
        engineLoader,
    });

    perfHud = new PerfHud(root, {
        scene,
        getSnapInfo: () => ({ ...surface.snapInfo(), stripBytes: pinnedStrip ? pinnedStrip.snapBytes() : 0 }),
        onStressTest: () => {
            const batch = scene.generateStressStrokes(200);
            for (const s of batch) scene.strokes.push(s);
            historyProxy.push({ type: 'batch-add', strokes: batch });
            surface.renderCommittedNow();
            if (pinnedStrip) pinnedStrip.syncIfShowingPage(scene.currentPage.id);
            syncUI();
            storage.scheduleSave(scene);
        },
    });

    // Static widget pictures: the pinned strip and the pixelated pan/zoom draw these.
    // Which widgets need a picture: the current page's with the pixel effect, the pinned page's.
    const pictureNeeds = () => {
        const ids = new Set();
        if (scene.settings.gestureEffect === 'pixel' && scene.settings.fastPan !== false) {
            for (const w of scene.widgets) ids.add(w.id);
        }
        const pinned = pinnedStrip ? pinnedStrip.pinnedPage() : null;
        if (pinned) for (const w of pinned.widgets || []) ids.add(w.id);
        return ids;
    };
    const widgetPictures = new WidgetPictureCache({
        engineLoader,
        getTheme,
        isWanted: (id) => pictureNeeds().has(id),
        getMountedElement: (id) => (widgetManager ? widgetManager.getElement(id) : null),
        onUpdate: () => {
            if (pinnedStrip && pinnedStrip.active) pinnedStrip.render();
        },
    });
    surface.getWidgetPictures = () => widgetPictures.picturesFor(scene.widgets);
    surface.getConnectorShapes = () => (connectorManager ? connectorManager.shapesForPicture() : []);
    // Free pictures nobody needs and prepare the ones that will be: after a page switch,
    // a pin change or a change of the pan/zoom effect.
    syncPictureNeeds = () => {
        widgetPictures.retain(pictureNeeds());
        if (scene.settings.gestureEffect === 'pixel' && scene.settings.fastPan !== false) {
            for (const w of scene.widgets) widgetPictures.request(w);
        }
    };

    pinnedStrip = new PinnedStrip(root, {
        surface,
        scene,
        getWidgetPictures: (page) => widgetPictures.availableFor(page.widgets || []),
        onPinChange: () => syncPictureNeeds(),
        onJumpToPage: (pageIndex, targetCam) => {
            if (pageIndex !== scene.currentPageIndex) {
                switchToPage(pageIndex, targetCam);
            } else {
                surface.animateCameraTo(targetCam, 180);
            }
        },
    });

    optionsMenu = new OptionsMenu(root, {
        scene,
        getTheme,
        onToggleTheme: (nextTheme) => applyTheme(nextTheme),
        onSettingChange: (key, value) => {
            storage.saveSettings(scene.settings);
            if (key === 'gestureEffect' || key === 'fastPan') syncPictureNeeds();
            if (key === 'snapRelease') {
                surface.snapReleaseSettingChanged();
                pinnedStrip.snapReleaseSettingChanged();
            }
            if (key === 'showCropMarks') {
                surface.requestCommittedRedraw();
                pinnedStrip.render();
            }
            if (key === 'lowDpr') {
                surface.resize();
                pinnedStrip.render();
                perfHud.refreshSceneStats(surface.dpr);
                perfHud.refreshScreen();
            }
            if (key === 'showHud') {
                perfHud.setVisible(value);
                perfHud.refreshSceneStats(surface.dpr);
            }
            if (key === 'uiSize' || key === 'toolbarLayout' || key === 'toolbarSide' || key === 'toolbarMinimal') {
                if (toolbar) toolbar.relayout();
                requestAnimationFrame(() => perfHud.refreshScreen());
            }
            if (key === 'zoomLock' && toolbar) {
                toolbar.updateZoom(scene.camera);
            }
        },
        onPageBackgroundChange: () => {
            surface.requestCommittedRedraw();
            pinnedStrip.syncIfShowingPage(scene.currentPage.id);
            storage.scheduleSave(scene);
        },
        onExportJSON: () => storage.exportJSONFile(scene),
        onExportSVG: () => downloadPageSVG(scene, {
            pageIndex: scene.currentPageIndex,
            theme: getTheme(),
            overlay,
            widgetManager,
        }),
        // PDF export (about 11 KB) loads when it is asked for
        onExportPDF: () => import('./export/pdf-export.js').then(({ exportSceneToPDF }) => exportSceneToPDF(scene, {
            theme: getTheme(),
            overlay,
            widgetManager,
        })),
        onImportJSON: (data) => {
            if (scene.loadJSON(data)) {
                if (inputController) inputController.cancelActive();
                surface.cancelCameraMotion();
                if (surface.overviewMode) {
                    surface.overviewMode = false;
                    surface.savedCamera = null;
                    overlay.setOverviewMode(false);
                }
                historyProxy.clearAll();
                if (lasso) lasso.clearSelection();
                if (connectorManager) {
                    connectorManager.clearSelection();
                    connectorManager.clearPending();
                }
                if (widgetManager) widgetManager.clearSelection();
                pinnedStrip.close();
                widgetPictures.clear();
                surface.renderCommittedNow();
                surface.renderActiveNow();
                if (connectorManager) connectorManager.syncFromScene();
                if (widgetManager) widgetManager.syncFromScene();
                syncPictureNeeds();
                syncUI();
                saveBoardNowSafe();
                engineLoader.ensureForPage(scene.currentPage);
            }
        },
        onClearBoard: () => {
            if (scene.isPageEmpty()) return;
            const prevStrokes = scene.strokes.slice();
            const prevWidgets = scene.widgets.slice();
            const prevConnectors = scene.connectors.slice();
            scene.strokes.length = 0;
            scene.widgets.length = 0;
            scene.connectors.length = 0;
            historyProxy.push({
                type: 'clear',
                strokes: prevStrokes,
                widgets: prevWidgets,
                connectors: prevConnectors,
            });
            if (lasso) lasso.clearSelection();
            if (connectorManager) {
                connectorManager.clearSelection();
                connectorManager.clearPending();
            }
            if (widgetManager) widgetManager.clearSelection();
            surface.renderCommittedNow();
            if (connectorManager) connectorManager.syncFromScene();
            if (widgetManager) widgetManager.syncFromScene();
            syncPictureNeeds();
            pinnedStrip.syncIfShowingPage(scene.currentPage.id);
            syncUI();
            scheduleSaveSafe();
        },
        onDeletePage: () => {
            const deletedId = scene.currentPage.id;
            if (scene.deleteCurrentPage()) {
                if (inputController) inputController.cancelActive();
                surface.cancelCameraMotion();
                pageHistories.delete(deletedId);
                if (lasso) lasso.clearSelection();
                if (connectorManager) connectorManager.clearSelection();
                if (widgetManager) widgetManager.clearSelection();
                if (surface.overviewMode) {
                    surface.overviewMode = false;
                    surface.savedCamera = null;
                    overlay.setOverviewMode(false);
                }
                surface.renderCommittedNow();
                surface.renderActiveNow();
                if (connectorManager) connectorManager.syncFromScene();
                if (widgetManager) widgetManager.syncFromScene();
                pinnedStrip.render();
                syncPictureNeeds();
                syncUI();
                saveBoardNowSafe();
                engineLoader.ensureForPage(scene.currentPage);
            }
        },
        onClearCache: () => {
            surface.releaseSnapCanvases({ force: true });
            pinnedStrip.releaseSnapCanvases({ force: true });
            widgetPictures.clear();
            exercisePicker.clearCache();
            historyProxy.clearOtherPages(scene.currentPage.id);
            syncPictureNeeds();
            syncUI();
        },
        onClearHistory: () => {
            historyProxy.clearAll();
            syncUI();
        },
        onResetBoard: () => {
            if (inputController) inputController.cancelActive();
            surface.cancelCameraMotion();
            if (surface.overviewMode) {
                surface.overviewMode = false;
                surface.savedCamera = null;
                overlay.setOverviewMode(false);
            }
            if (lasso) lasso.clearSelection();
            if (connectorManager) {
                connectorManager.clearSelection();
                connectorManager.clearPending();
            }
            if (widgetManager) widgetManager.clearSelection();
            pinnedStrip.close();
            historyProxy.clearAll();
            widgetPictures.clear();
            exercisePicker.clearCache();
            surface.releaseSnapCanvases({ force: true });
            scene.resetAll();
            surface.renderCommittedNow();
            surface.renderActiveNow();
            if (connectorManager) connectorManager.syncFromScene();
            if (widgetManager) widgetManager.syncFromScene();
            syncUI();
            saveBoardNowSafe();
        },
    });

    futureMenus = new FutureMenus(root, {
        engineLoader,
        exercisePicker,
        onInsertPlot: (cfg) => widgetManager.insertWidget('plot', cfg),
        onInsertDiagram: (kind, cfg) => widgetManager.insertWidget(kind, cfg),
        onInsertExercise: (payload) => widgetManager.insertWidget('exercise', payload),
        onUpdateWidget: (id, data) => widgetManager.updateWidgetData(id, data),
        getWidget: (id) => widgetManager.getWidget(id),
        onClose: () => {
            if (toolbar) {
                toolbar.setActiveFuturePopover(null);
                toolbar.anchorPopover(null);
            }
        },
    });

    connectorManager = new ConnectorManager({
        scene,
        history: historyProxy,
        overlay,
        surface,
        getTheme,
        getToolState: () => (toolbar ? toolbar.getToolState() : {}),
        onSwitchToPage: (pageIndex, targetCam) => switchToPage(pageIndex, targetCam),
        onSceneMutated: () => {
            pinnedStrip.syncIfShowingPage(scene.currentPage.id);
            syncUI();
            storage.scheduleSave(scene);
        },
        onStateChange: ({ mode, pendingPair, openConnectors, activateTool }) => {
            if (toolbar) {
                toolbar.setConnectorState({ mode, pendingPair, openConnectors, activateTool });
            }
        },
    });

    toolbar = new BoardToolbar(root, {
        getTheme,
        getSettings: () => scene.settings,
        onSettingChange: (key, value) => {
            scene.settings[key] = value;
            storage.saveSettings(scene.settings);
            optionsMenu.syncFromState();
            if (key === 'zoomLock') toolbar.updateZoom(scene.camera);
        },
        onToolChange: (toolState) => {
            root.classList.toggle('is-tool-pan', toolState.tool === 'pan');
            if (toolState.tool !== 'lasso' && lasso) lasso.clearSelection();
            if (toolState.tool !== 'connector' && connectorManager) connectorManager.clearSelection();
            if (toolState.tool === 'connector' && toolState.connectorMode === 'new' && connectorManager) {
                connectorManager.clearPending();
            }
            if (widgetManager) widgetManager.clearSelection();
        },
        onLassoAction: (action, toolState) => {
            if (!lasso) return;
            if (action === 'duplicate') lasso.duplicateSelection();
            else if (action === 'recolor') lasso.recolorSelection(toolState.penColor);
            else if (action === 'delete') lasso.deleteSelection();
        },
        onSelectOpenConnector: (pair) => {
            if (connectorManager) connectorManager.armPair(pair, { activateTool: true });
        },
        onUndo: () => {
            if (historyProxy.undo(scene.currentPage)) {
                if (lasso) lasso.syncWithScene();
                surface.renderCommittedNow();
                if (connectorManager) connectorManager.syncFromScene();
                if (widgetManager) widgetManager.syncFromScene();
                pinnedStrip.syncIfShowingPage(scene.currentPage.id);
                syncUI();
                storage.scheduleSave(scene);
            }
        },
        onRedo: () => {
            if (historyProxy.redo(scene.currentPage)) {
                if (lasso) lasso.syncWithScene();
                surface.renderCommittedNow();
                if (connectorManager) connectorManager.syncFromScene();
                if (widgetManager) widgetManager.syncFromScene();
                pinnedStrip.syncIfShowingPage(scene.currentPage.id);
                syncUI();
                storage.scheduleSave(scene);
            }
        },
        onPinTop: () => pinnedStrip.pinAndContinue('top'),
        onPinLeft: () => pinnedStrip.pinAndContinue('left'),
        onToggleOverview: () => {
            surface.toggleOverview();
            syncUI();
        },
        onToggleOptions: (force) => {
            if (force === false) {
                if (optionsMenu.open) {
                    optionsMenu.hide();
                    toolbar.anchorPopover(null);
                }
            } else {
                futureMenus.hideAll();
                toolbar.setActiveFuturePopover(null);
                optionsMenu.toggle();
                toolbar.anchorPopover(optionsMenu.open ? optionsMenu.el : null, 'options');
            }
        },
        onToggleFuturePopover: (name) => {
            if (optionsMenu.open) {
                optionsMenu.hide();
                toolbar.anchorPopover(null);
            }
            if (!name) {
                if (futureMenus.activePopover) {
                    futureMenus.hideAll();
                    toolbar.anchorPopover(null);
                }
                toolbar.setActiveFuturePopover(null);
            } else {
                const opened = futureMenus.toggle(name);
                toolbar.setActiveFuturePopover(opened);
                toolbar.anchorPopover(opened ? futureMenus.popovers[opened] : null, opened);
            }
        },
        onResetZoom: () => {
            zoomAnimTarget = null;
            const baseScale = scene.camera.baseScale;
            const centerWx = scene.camera.x + (surface.width / scene.camera.scale) * 0.5;
            const centerWy = scene.camera.y + (surface.height / scene.camera.scale) * 0.5;
            surface.glideCameraTo({
                scale: baseScale,
                x: centerWx - (surface.width / baseScale) * 0.5,
                y: centerWy - (surface.height / baseScale) * 0.5,
            }, 180, null, 'out');
        },
        onZoomStep: (dir) => {
            const factor = dir > 0 ? 1.25 : 1 / 1.25;
            // Repeated taps build on the pending target, not on the halfway camera.
            const fromScale = (surface.isGliding() && zoomAnimTarget != null) ? zoomAnimTarget : scene.camera.scale;
            const targetScale = clamp(fromScale * factor, MIN_SCALE, MAX_SCALE);
            zoomAnimTarget = targetScale;
            const centerWx = scene.camera.x + (surface.width / scene.camera.scale) * 0.5;
            const centerWy = scene.camera.y + (surface.height / scene.camera.scale) * 0.5;
            surface.glideCameraTo({
                scale: targetScale,
                x: centerWx - (surface.width / targetScale) * 0.5,
                y: centerWy - (surface.height / targetScale) * 0.5,
            }, 140, () => { zoomAnimTarget = null; }, 'out');
        },
        onPrevPage: () => switchToPage(scene.currentPageIndex - 1),
        onNextPage: () => switchToPage(scene.currentPageIndex + 1),
        onAddPage: () => {
            if (inputController) inputController.cancelActive();
            surface.cancelCameraMotion();
            if (surface.overviewMode) {
                surface.overviewMode = false;
                surface.savedCamera = null;
                overlay.setOverviewMode(false);
            }
            scene.addPage(true);
            if (lasso) lasso.clearSelection();
            if (connectorManager) connectorManager.clearSelection();
            if (widgetManager) widgetManager.clearSelection();
            surface.renderCommittedNow();
            surface.renderActiveNow();
            if (connectorManager) connectorManager.syncFromScene();
            if (widgetManager) widgetManager.syncFromScene();
            pinnedStrip.render();
            syncPictureNeeds();
            syncUI();
            saveBoardNowSafe();
        },
    });

    quickMenu = new QuickMenu(root, {
        toolbar,
        getTheme,
        onUndo: () => toolbar.onUndo && toolbar.onUndo(),
    });

    inputController = new InputController(surface, {
        scene,
        history: historyProxy,
        overlay,
        lasso,
        getToolState: () => toolbar.getToolState(),
        onCanvasTouch: () => {
            const hadPopover = Boolean(optionsMenu.open || futureMenus.activePopover || quickMenu.isOpen);
            const hasTray = Boolean(toolbar.openTray);
            const hasConnSel = Boolean(connectorManager && connectorManager.selectedId);
            const hasWidgetSel = Boolean(widgetManager && widgetManager.editingId);
            const now = performance.now();
            // Fast path on normal writing: avoid touching DOM at all when nothing is open.
            if (!hadPopover && !hasTray && !hasConnSel && !hasWidgetSel) {
                return now - lastDismissAt < 200;
            }
            if (quickMenu.isOpen) quickMenu.hide();
            if (hasTray) toolbar.closeTrays();
            if (optionsMenu.open) optionsMenu.hide();
            if (futureMenus.activePopover) {
                futureMenus.hideAll();
                toolbar.setActiveFuturePopover(null);
            }
            if (toolbar.anchoredPopover) toolbar.anchorPopover(null);
            if (hasConnSel) connectorManager.clearSelection();
            if (hasWidgetSel) widgetManager.clearSelection();
            // The second finger of a two-finger tap that closed a menu must not draw either.
            if (hadPopover) lastDismissAt = now;
            return hadPopover || now - lastDismissAt < 200;
        },
        onConnectorPlace: (wx, wy) => {
            if (connectorManager) connectorManager.handlePlaceAt(wx, wy);
        },
        onSceneMutated: () => {
            pinnedStrip.syncIfShowingPage(scene.currentPage.id);
            syncUI();
            scheduleSaveSafe();
        },
        onCameraChange: (cam) => {
            toolbar.updateZoom(cam);
            scheduleSaveSafe(500);
        },
        onOverviewPick: () => syncUI(),
        onTelemetry: (info) => perfHud.recordTelemetry(info),
        onTwoFingerTap: (x, y) => {
            toolbar.closeTrays();
            optionsMenu.hide();
            futureMenus.hideAll();
            toolbar.setActiveFuturePopover(null);
            toolbar.anchorPopover(null);
            quickMenu.open(x, y);
        },
    });

    // Presets for the diagram editor: fetched once the board is idle, off the start-up path
    const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 1500));
    idle(() => { loadPresets().catch(() => { /* retried when the editor opens */ }); });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
        const tag = e.target && e.target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;

        const mod = e.metaKey || e.ctrlKey;
        if (mod && e.key.toLowerCase() === 'z') {
            e.preventDefault();
            if (e.shiftKey) {
                if (historyProxy.redo(scene.currentPage)) {
                    if (lasso) lasso.syncWithScene();
                    surface.renderCommittedNow();
                    if (connectorManager) connectorManager.syncFromScene();
                    if (widgetManager) widgetManager.syncFromScene();
                    pinnedStrip.syncIfShowingPage(scene.currentPage.id);
                    syncUI();
                    storage.scheduleSave(scene);
                }
            } else if (historyProxy.undo(scene.currentPage)) {
                if (lasso) lasso.syncWithScene();
                surface.renderCommittedNow();
                if (connectorManager) connectorManager.syncFromScene();
                if (widgetManager) widgetManager.syncFromScene();
                pinnedStrip.syncIfShowingPage(scene.currentPage.id);
                syncUI();
                storage.scheduleSave(scene);
            }
            return;
        }
        if (mod && e.key.toLowerCase() === 'y') {
            e.preventDefault();
            if (historyProxy.redo(scene.currentPage)) {
                if (lasso) lasso.syncWithScene();
                surface.renderCommittedNow();
                if (connectorManager) connectorManager.syncFromScene();
                if (widgetManager) widgetManager.syncFromScene();
                pinnedStrip.syncIfShowingPage(scene.currentPage.id);
                syncUI();
                storage.scheduleSave(scene);
            }
            return;
        }
        if (mod) return;

        if (e.key === 'PageUp' || (e.altKey && e.key === 'ArrowLeft')) {
            e.preventDefault();
            switchToPage(scene.currentPageIndex - 1);
            return;
        }
        if (e.key === 'PageDown' || (e.altKey && e.key === 'ArrowRight')) {
            e.preventDefault();
            switchToPage(scene.currentPageIndex + 1);
            return;
        }

        if (e.key === 'Delete' || e.key === 'Backspace') {
            if (toolbar.getToolState().tool === 'lasso' && lasso && lasso.hasSelection) {
                e.preventDefault();
                lasso.deleteSelection();
            }
            return;
        }

        switch (e.key.toLowerCase()) {
            case 'p': toolbar.selectTool('pen'); break;
            case 'e': toolbar.selectTool('eraser', true); break;
            case 'h': toolbar.selectTool('highlighter'); break;
            case 'm': toolbar.selectTool('pan'); break;
            case 'l': toolbar.selectTool('laser'); break;
            case 'o':
                surface.toggleOverview();
                syncUI();
                break;
            case 'escape':
                toolbar.closeTrays();
                optionsMenu.hide();
                futureMenus.hideAll();
                toolbar.setActiveFuturePopover(null);
                toolbar.anchorPopover(null);
                if (lasso && lasso.hasSelection) lasso.clearSelection();
                if (connectorManager) connectorManager.clearSelection();
                if (widgetManager) widgetManager.clearSelection();
                if (surface.overviewMode) {
                    surface.exitOverview();
                    syncUI();
                }
                break;
        }
    });

    // Resize & lifecycle autosave
    const ro = new ResizeObserver(() => {
        surface.resize();
        if (inputController) inputController.invalidateRect();
        pinnedStrip.render();
        toolbar.updateZoom(scene.camera);
        toolbar.relayout();
        perfHud.refreshSceneStats(surface.dpr);
        perfHud.refreshScreen();
    });
    ro.observe(canvasHost);

    window.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') {
            saveBoardNowSafe();
            // Nobody pans a hidden board: free the pan/zoom pictures now (unless set to 'never').
            surface.releaseSnapCanvases();
            pinnedStrip.releaseSnapCanvases();
        } else if (document.visibilityState === 'visible') {
            // Repaint cleanly when returning from background / screen wake (Android GPU eviction).
            surface.renderCommittedNow();
            surface.renderActiveNow();
        }
    });
    window.addEventListener('pagehide', () => saveBoardNowSafe());

    // Restore persisted board from IndexedDB if available
    const saved = await storage.loadBoard();
    boardLoaded = true;
    if (saved) {
        scene.loadJSON(saved);
        surface.renderCommittedNow();
        widgetManager.syncFromScene();
        engineLoader.ensureForPage(scene.currentPage);
    }
    if (connectorManager) connectorManager.syncFromScene();
    syncPictureNeeds();
    syncUI();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMatephisBoard);
} else {
    initMatephisBoard();
}
