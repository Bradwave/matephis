require 'cgi'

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
    NAME = /\A[\w-]+\z/
    ATTR = /([a-zA-Z][\w:-]*)="([^"]*)"/

    def initialize(tag_name, markup, tokens)
      super
      @name, rest = markup.strip.split(/\s+/, 2)
      raise SyntaxError, 'icon: missing icon name' if @name.nil? || @name.empty?
      raise ArgumentError, "icon: invalid icon name '#{@name}'" unless @name =~ NAME

      rest = (rest || '').strip
      @attrs = rest.scan(ATTR)
      leftover = rest.gsub(ATTR, '').strip
      raise SyntaxError, "icon: unexpected markup '#{leftover}' in '#{markup.strip}'" unless leftover.empty?
    end

    def render(context)
      site = context.registers[:site]
      path = File.join(site.source, DIR, "#{@name}.svg")
      raise ArgumentError, "icon: unknown icon '#{@name}' (no #{path})" unless File.file?(path)

      svg = File.read(path).strip
      open_tag = svg[/\A<svg\b[^>]*>/]
      @attrs.each do |key, value|
        escaped = CGI.escapeHTML(value)
        open_tag =
          if open_tag =~ /\s#{Regexp.escape(key)}="[^"]*"/
            open_tag.sub(/(\s#{Regexp.escape(key)}=)"[^"]*"/) { "#{Regexp.last_match(1)}\"#{escaped}\"" }
          else
            open_tag.sub(/>\z/, " #{key}=\"#{escaped}\">")
          end
      end
      unless open_tag =~ /\saria-(?:hidden|label|labelledby)=/
        open_tag = open_tag.sub(/>\z/, ' aria-hidden="true">')
      end
      svg.sub(/\A<svg\b[^>]*>/) { open_tag }
    end
  end
end

Liquid::Template.register_tag('icon', Matephis::IconTag)
