/* WebMCP: exposes a few read-only site tools to in-browser agents. No-op where unsupported. */
(function () {
  var mc = navigator.modelContext || document.modelContext;
  if (!mc || typeof mc.registerTool !== 'function') return;
  var text = function (s) { return { content: [{ type: 'text', text: s }] }; };
  var SECTIONS = ['about', 'skills', 'experience', 'education', 'certifications', 'projects', 'services', 'contact'];
  try {
    mc.registerTool({
      name: 'get_contact_info',
      description: 'Get Mina Ashraf\'s contact details and profile links.',
      inputSchema: { type: 'object', properties: {} },
      execute: function () {
        return text(JSON.stringify({
          email: 'Engminaashraf019@gmail.com',
          github: 'https://github.com/Eng-MinaAshraf',
          linkedin: 'https://www.linkedin.com/in/eng-mina-ashraf/'
        }));
      }
    });
    mc.registerTool({
      name: 'go_to_section',
      description: 'Scroll the portfolio to a section.',
      inputSchema: { type: 'object', properties: { section: { type: 'string', enum: SECTIONS } }, required: ['section'] },
      execute: function (args) {
        var el = args && document.getElementById(args.section);
        if (!el || SECTIONS.indexOf(args.section) < 0) return text('Unknown section');
        el.scrollIntoView({ behavior: 'smooth' });
        return text('Scrolled to ' + args.section);
      }
    });
  } catch (e) { /* ignore */ }
})();
