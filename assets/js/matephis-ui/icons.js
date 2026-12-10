/**
 * Icon registry (#105): every icon the engines and layouts draw, one SVG file each in ./icons/.
 * Engines call `icon(name)`; layouts use the `{% icon name %}` Liquid tag (_plugins/icon_tag.rb),
 * which reads the same files. Components never embed SVG markup themselves, so the icon rework
 * (#52) only swaps these files.
 *
 * Names describe meaning, not shape. `-line` marks the stroked 24×24 line set (TOC, slides, exam)
 * next to its filled Material counterpart.
 *
 * The SVGs are inlined as strings at build time (esbuild --loader:.svg=text).
 */
import i_add from './icons/add.svg';
import i_axes from './icons/axes.svg';
import i_bar_dock_left from './icons/bar-dock-left.svg';
import i_bar_dock_right from './icons/bar-dock-right.svg';
import i_bar_expand from './icons/bar-expand.svg';
import i_bar_minimize from './icons/bar-minimize.svg';
import i_bar_move_left from './icons/bar-move-left.svg';
import i_bar_move_right from './icons/bar-move-right.svg';
import i_chart from './icons/chart.svg';
import i_chevron_left from './icons/chevron-left.svg';
import i_chevron_right from './icons/chevron-right.svg';
import i_clear from './icons/clear.svg';
import i_close from './icons/close.svg';
import i_close_line from './icons/close-line.svg';
import i_cloud from './icons/cloud.svg';
import i_code from './icons/code.svg';
import i_connector from './icons/connector.svg';
import i_delete from './icons/delete.svg';
import i_delete_line from './icons/delete-line.svg';
import i_diagram from './icons/diagram.svg';
import i_download from './icons/download.svg';
import i_draw_lock from './icons/draw-lock.svg';
import i_draw_lock_open from './icons/draw-lock-open.svg';
import i_enlarge from './icons/enlarge.svg';
import i_eraser from './icons/eraser.svg';
import i_exercise from './icons/exercise.svg';
import i_faster from './icons/faster.svg';
import i_font_size from './icons/font-size.svg';
import i_fullscreen from './icons/fullscreen.svg';
import i_fullscreen_exit from './icons/fullscreen-exit.svg';
import i_grip from './icons/grip.svg';
import i_highlighter from './icons/highlighter.svg';
import i_insert from './icons/insert.svg';
import i_interact from './icons/interact.svg';
import i_jump from './icons/jump.svg';
import i_keypad_line from './icons/keypad-line.svg';
import i_laser from './icons/laser.svg';
import i_lasso from './icons/lasso.svg';
import i_link from './icons/link.svg';
import i_list_line from './icons/list-line.svg';
import i_lock from './icons/lock.svg';
import i_lock_open from './icons/lock-open.svg';
import i_logo from './icons/logo.svg';
import i_menu_line from './icons/menu-line.svg';
import i_moon from './icons/moon.svg';
import i_more from './icons/more.svg';
import i_next_line from './icons/next-line.svg';
import i_overview from './icons/overview.svg';
import i_palette from './icons/palette.svg';
import i_pan from './icons/pan.svg';
import i_pause from './icons/pause.svg';
import i_pen from './icons/pen.svg';
import i_pin_left from './icons/pin-left.svg';
import i_pin_top from './icons/pin-top.svg';
import i_play from './icons/play.svg';
import i_point from './icons/point.svg';
import i_present from './icons/present.svg';
import i_present_pause from './icons/present-pause.svg';
import i_previous_line from './icons/previous-line.svg';
import i_qr from './icons/qr.svg';
import i_redo from './icons/redo.svg';
import i_refresh from './icons/refresh.svg';
import i_remove from './icons/remove.svg';
import i_replay from './icons/replay.svg';
import i_reset from './icons/reset.svg';
import i_search from './icons/search.svg';
import i_shape_arrow from './icons/shape-arrow.svg';
import i_shape_ellipse from './icons/shape-ellipse.svg';
import i_shape_line from './icons/shape-line.svg';
import i_shape_rect from './icons/shape-rect.svg';
import i_shape_triangle from './icons/shape-triangle.svg';
import i_shapes from './icons/shapes.svg';
import i_shuffle_line from './icons/shuffle-line.svg';
import i_slope from './icons/slope.svg';
import i_slower from './icons/slower.svg';
import i_snap from './icons/snap.svg';
import i_step_down_line from './icons/step-down-line.svg';
import i_step_up_line from './icons/step-up-line.svg';
import i_stroke_thick from './icons/stroke-thick.svg';
import i_stroke_thin from './icons/stroke-thin.svg';
import i_sun from './icons/sun.svg';
import i_tangent from './icons/tangent.svg';
import i_trace from './icons/trace.svg';
import i_tune from './icons/tune.svg';
import i_undo from './icons/undo.svg';
import i_undo_line from './icons/undo-line.svg';
import i_upload from './icons/upload.svg';
import i_user_line from './icons/user-line.svg';

const ICONS = {
    'add': i_add,
    'axes': i_axes,
    'bar-dock-left': i_bar_dock_left,
    'bar-dock-right': i_bar_dock_right,
    'bar-expand': i_bar_expand,
    'bar-minimize': i_bar_minimize,
    'bar-move-left': i_bar_move_left,
    'bar-move-right': i_bar_move_right,
    'chart': i_chart,
    'chevron-left': i_chevron_left,
    'chevron-right': i_chevron_right,
    'clear': i_clear,
    'close': i_close,
    'close-line': i_close_line,
    'cloud': i_cloud,
    'code': i_code,
    'connector': i_connector,
    'delete': i_delete,
    'delete-line': i_delete_line,
    'diagram': i_diagram,
    'download': i_download,
    'draw-lock': i_draw_lock,
    'draw-lock-open': i_draw_lock_open,
    'enlarge': i_enlarge,
    'eraser': i_eraser,
    'exercise': i_exercise,
    'faster': i_faster,
    'font-size': i_font_size,
    'fullscreen': i_fullscreen,
    'fullscreen-exit': i_fullscreen_exit,
    'grip': i_grip,
    'highlighter': i_highlighter,
    'insert': i_insert,
    'interact': i_interact,
    'jump': i_jump,
    'keypad-line': i_keypad_line,
    'laser': i_laser,
    'lasso': i_lasso,
    'link': i_link,
    'list-line': i_list_line,
    'lock': i_lock,
    'lock-open': i_lock_open,
    'logo': i_logo,
    'menu-line': i_menu_line,
    'moon': i_moon,
    'more': i_more,
    'next-line': i_next_line,
    'overview': i_overview,
    'palette': i_palette,
    'pan': i_pan,
    'pause': i_pause,
    'pen': i_pen,
    'pin-left': i_pin_left,
    'pin-top': i_pin_top,
    'play': i_play,
    'point': i_point,
    'present': i_present,
    'present-pause': i_present_pause,
    'previous-line': i_previous_line,
    'qr': i_qr,
    'redo': i_redo,
    'refresh': i_refresh,
    'remove': i_remove,
    'replay': i_replay,
    'reset': i_reset,
    'search': i_search,
    'shape-arrow': i_shape_arrow,
    'shape-ellipse': i_shape_ellipse,
    'shape-line': i_shape_line,
    'shape-rect': i_shape_rect,
    'shape-triangle': i_shape_triangle,
    'shapes': i_shapes,
    'shuffle-line': i_shuffle_line,
    'slope': i_slope,
    'slower': i_slower,
    'snap': i_snap,
    'step-down-line': i_step_down_line,
    'step-up-line': i_step_up_line,
    'stroke-thick': i_stroke_thick,
    'stroke-thin': i_stroke_thin,
    'sun': i_sun,
    'tangent': i_tangent,
    'trace': i_trace,
    'tune': i_tune,
    'undo': i_undo,
    'undo-line': i_undo_line,
    'upload': i_upload,
    'user-line': i_user_line,
};

/** Names of every registered icon. */
export const ICON_NAMES = Object.freeze(Object.keys(ICONS));

/** True when `name` is a registered icon. */
export function hasIcon(name) {
    return typeof name === 'string' && Object.prototype.hasOwnProperty.call(ICONS, name);
}

/**
 * Inline SVG markup for a registered icon.
 * @param {string} name - registry name (file name without .svg)
 * @param {object} [opts]
 * @param {string} [opts.className] - class set on the <svg> element (e.g. a tray preview class)
 * @returns {string}
 */
export function icon(name, opts = {}) {
    if (!hasIcon(name)) throw new Error(`Unknown icon "${name}"`);
    let svg = ICONS[name];
    if (opts.className) {
        svg = svg.replace(/^<svg\b[^>]*>/, (tag) =>
            /\sclass="[^"]*"/.test(tag)
                ? tag.replace(/(\sclass=)"[^"]*"/, `$1"${opts.className}"`)
                : tag.replace(/^<svg\b/, `<svg class="${opts.className}"`),
        );
    }
    const openTag = svg.match(/^<svg\b[^>]*>/)?.[0] || '';
    if (!/\saria-(?:hidden|label|labelledby)=/.test(openTag)) {
        svg = svg.replace(/^<svg\b/, '<svg aria-hidden="true"');
    }
    return svg;
}
