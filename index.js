;(function () {
const choices = {
  mode: 'live test',
  align: 'left center right',
  size: 'compact standard wide fullscreen',
  frame: 'modal slideout bottom fullscreen',
}
function check(input, allowed, file) {
  for (const [key, value] of Object.entries(input)) {
    if (!Object.hasOwn(allowed, key))
      throw Error(file + ' use only ' + Object.keys(allowed).join(', '))
    const rule = allowed[key]
    if (rule && !rule.split(' ').includes(value))
      throw Error(file + ' choose ' + key + ' from ' + rule)
  }
}
function settings(input = {}, file) {
  check(input, { host: null, mode: choices.mode, loadOnEveryPage: null }, file)
  const {
    host = 'admin.plandalf.dev',
    mode = 'live',
    loadOnEveryPage = false,
  } = input
  if (
    typeof host !== 'string' ||
    host.length > 253 ||
    !/^([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+plandalf\.dev$/i.test(host)
  )
    throw Error(file + ' use a host like shop.plandalf.dev')
  if (typeof loadOnEveryPage !== 'boolean')
    throw Error(file + ' set loadOnEveryPage to true or false')
  return {
    mode,
    loadOnEveryPage,
    src: 'https://' + host.toLowerCase() + '/js/plandalf-sdk.js',
  }
}
function element(kind, input, config, file) {
  const buy = kind === 'BuyButton',
    timer = kind === 'DeadlineTimer'
  check(
    input,
    {
      slug: null,
      ...(buy
        ? { ...choices, label: null, timer: null, className: null }
        : timer
          ? { frame: 'inline bar banner' }
          : { mode: choices.mode }),
    },
    file,
  )
  let {
    slug,
    mode = config.mode,
    label = 'Buy now',
    align = 'left',
    className = 'plandalf-buy',
  } = input
  if (
    typeof slug === 'string' &&
    /^https?:\/\/[^/\s?#]+\/[^\s]*$/i.test(slug)
  ) {
    try {
      slug = new URL(slug).pathname.split('/').filter(Boolean).pop()
    } catch {
      slug = ''
    }
  }
  const valid = (s) => typeof s === 'string' && /^[a-z0-9_-]+$/i.test(s)
  if ((timer && slug !== input.slug) || !valid(slug) || ('timer' in input && !valid(input.timer)))
    throw Error(file + ' use a slug like spring-sale or a Checkout link')
  if (timer)
    return [
      'div',
      {
        'data-plandalf-promo': slug,
        'data-plandalf-frame': input.frame || 'inline',
      },
    ]
  if (!buy)
    return [
      'div',
      {
        'data-plandalf-mount': slug,
        'data-plandalf-mode': mode,
        style: { isolation: 'isolate' },
      },
    ]
  if (
    typeof label !== 'string' ||
    !label.trim() ||
    typeof className !== 'string' ||
    !className.trim()
  )
    throw Error(file + ' enter text for label and className')
  return [
    'button',
    {
      type: 'button',
      className,
      'data-plandalf-present': slug,
      'data-plandalf-mode': mode,
      'data-plandalf-frame': input.frame || 'modal',
      ...(input.size && { 'data-plandalf-size': input.size }),
      ...(input.timer && { 'data-plandalf-apply-promo': input.timer }),
    },
    label,
    align === 'center' ? 'center' : align,
  ]
}

function render(text, config, file) {
  const {type, ...options} = JSON.parse(text)
  if (!['BuyButton', 'Checkout', 'DeadlineTimer'].includes(type))
    throw Error('Choose BuyButton, Checkout or DeadlineTimer')
  const [tag, attrs, label, align] = element(type, options, config, file)
  if (align) attrs.style = 'float:none;width:auto;padding:.7em 1.2em;background:#12665c;color:white;border:0;border-radius:4px;cursor:pointer'
  else if (type === 'Checkout') attrs.style = 'margin:1em 0; isolation: isolate; width: 100%'
  const escape = value => value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
  const fields = Object.entries(attrs).map(([name,value]) =>
    (name === 'className' ? 'class' : name) + '="' + escape(value) + '"').join(' ')
  const html = '<'+tag+' '+fields+'>'+escape(label || '')+'</'+tag+'>'
  return align ? '<div style="margin:1em 0;text-align:'+align+'">'+html+'</div>' : html
}

function plugin(hook, vm) {
  hook.doneEach(() => {
    const file = vm.route.path
    const nodes = document.querySelectorAll('article pre[data-lang="plandalf"],article pre:has(code.language-plandalf)')
    let used = false
    for (const node of nodes) {
      try {
        node.outerHTML = render(node.querySelector('code').textContent, settings(vm.config.plandalf,file), file)
        used = true
      } catch (error) {
        node.remove()
        console.warn('Plandalf', file, error.message)
      }
    }
    try {
      const config = settings(vm.config.plandalf,file)
      if ((used || config.loadOnEveryPage) && !document.querySelector('script[src="'+config.src+'"]')) {
        const script = document.createElement('script')
        script.setAttribute('async', '')
        script.src = config.src
        document.head.append(script)
      }
    } catch (error) { console.warn('Plandalf', file, error.message) }
  })
}
if (typeof window !== 'undefined') {
  const config = window.$docsify ||= {}
  config.plugins = [...(config.plugins || []),plugin]
} else module.exports = {render,settings}
})()
