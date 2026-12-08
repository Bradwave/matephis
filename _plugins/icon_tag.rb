# {% icon name %} — inline SVG from the icon registry (assets/js/matephis-ui/icons/NAME.svg).
#
# The same files are bundled by the engines through `icon(name)` in
# assets/js/matephis-ui/icons.js, so layouts and engines draw from one set (#105).
#
# Extra attributes are set on the <svg> element; one the file already has is replaced:
#   {% icon draw-lock class="icon-lock" %}
#   {% icon moon class="material-icon" height="18" width="18" %}
module Matephis
  class IconTag < Liquid::Tag
    DIR = File.join('assets', 'js', 'matephis-ui', 'icons')
    ATTR = /([a-zA-Z][\w:-]*)="([^"]*)"/

    def initialize(tag_name, markup, tokens)
      super
      @name, rest = markup.strip.split(/\s+/, 2)
      raise SyntaxError, 'icon: missing icon name' if @name.nil? || @name.empty?
      @attrs = (rest || '').scan(ATTR)
    end

    def render(context)
      site = context.registers[:site]
      path = File.join(site.source, DIR, "#{@name}.svg")
      raise ArgumentError, "icon: unknown icon '#{@name}' (no #{path})" unless File.file?(path)

      svg = File.read(path).strip
      @attrs.each do |key, value|
        open_tag = svg[/\A<svg\b[^>]*>/]
        new_tag =
          if open_tag =~ /\s#{Regexp.escape(key)}="[^"]*"/
            open_tag.sub(/(\s#{Regexp.escape(key)}=)"[^"]*"/) { "#{Regexp.last_match(1)}\"#{value}\"" }
          else
            open_tag.sub(/>\z/, " #{key}=\"#{value}\">")
          end
        svg = svg.sub(open_tag) { new_tag }
      end
      svg
    end
  end
end

Liquid::Template.register_tag('icon', Matephis::IconTag)
