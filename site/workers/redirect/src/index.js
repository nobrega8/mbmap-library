// Sends every address of the old domain to the same page on mbmap.com
export default {
  fetch(request) {
    const url = new URL(request.url);
    return Response.redirect(`https://mbmap.com${url.pathname}${url.search}`, 301);
  },
};
