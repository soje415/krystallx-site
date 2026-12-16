// Canonical host: www.krystallxsheild.org → krystallxsheild.org (301, path and
// query kept). Done here because the zone's Redirect Rules aren't reachable with
// the deploy credentials. public/_routes.json keeps static assets out of this
// function so they don't count against the free-plan Functions allowance.
export const onRequest: PagesFunction = async ({ request, next }) => {
  const url = new URL(request.url)
  if (url.hostname === 'www.krystallxsheild.org') {
    url.hostname = 'krystallxsheild.org'
    url.protocol = 'https:'
    return Response.redirect(url.toString(), 301)
  }
  return next()
}
