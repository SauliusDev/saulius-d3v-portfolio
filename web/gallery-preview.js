// Keep previous preview links useful, but show the real integrated component.
const params = new URLSearchParams(location.search);
const target = new URL('/', location.origin);
target.searchParams.set('screen', 'case');
target.searchParams.set('project', params.get('project') || 'mobile-apps');
target.searchParams.set('gallery-preview', params.get('variant') === 'flip' ? 'flip' : 'filmstrip');
target.hash = 'showcase-title';
location.replace(target);
