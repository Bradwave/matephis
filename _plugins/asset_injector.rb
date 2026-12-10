# Automatically injects plot/circuit/slides/physics assets if code blocks or markers exist in content
Jekyll::Hooks.register [:documents, :pages], :pre_render do |doc|
  return if doc.data['no_auto_assets']
  content = doc.content.to_s
  
  if content.include?('language-matephis') || content.include?('matephis-plot') || content =~ /```\s*matephis/
    doc.data['plot'] = true
  end

  if content.include?('language-circuit') || content.include?('matephis-circuit') || content =~ /```\s*circuit/
    doc.data['circuit'] = true
  end

  if content.include?('language-physics') || content.include?('matephis-physics') || content =~ /```\s*physics/
    doc.data['physics'] = true
    # The physics bundle uses the plot engine's modules (matephis-plot-src/shared.js)
    doc.data['plot'] = true
  end

  if content.include?('language-sets') || content.include?('matephis-sets') || content =~ /```\s*sets/
    doc.data['sets'] = true
    # The sets bundle uses the plot engine's modules (matephis-plot-src/shared.js)
    doc.data['plot'] = true
  end

  if content.include?('language-slides') || content.include?('matephis-slides') || content =~ /```\s*slides/
    doc.data['slides'] = true
  end
end
