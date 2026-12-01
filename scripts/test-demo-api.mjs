import assert from 'node:assert/strict'
import { createServer } from 'vite'

const server = await createServer({
  appType: 'custom',
  logLevel: 'error',
  server: { middlewareMode: true },
})

try {
  const api = await server.ssrLoadModule('/src/lib/demoApi.ts')
  const { PLAYER_ONE_ID } = await server.ssrLoadModule('/src/lib/demoData.ts')

  const all = await api.getTitles({ pageSize: 100 })
  assert.equal(all.total, 40)
  assert.equal(all.items.length, 40)
  console.log('catalog: 40 demo titles')

  const pc2020 = await api.getTitles({ platform: 'pc', year: 2020, pageSize: 100 })
  assert.ok(pc2020.items.length >= 3)
  assert.ok(pc2020.items.every((game) => game.year === 2020 && game.platform.includes('PC')))
  console.log(`filters: ${pc2020.items.length} PC games from 2020`)

  const search = await api.getTitles({ search: 'elden', pageSize: 100 })
  assert.equal(search.total, 1)
  assert.match(search.items[0].title, /Elden Ring/i)
  console.log('search: Elden Ring found')

  const profileBefore = await api.getProfile(PLAYER_ONE_ID)
  assert.ok(profileBefore)
  assert.equal(profileBefore.rank_points, 12)

  const titleBefore = await api.getTitleById(1)
  assert.ok(titleBefore)
  const ratingsBefore = await api.getTitleRatings(1)
  assert.ok(ratingsBefore.length > 0)

  await api.saveRating({
    userId: PLAYER_ONE_ID,
    titleId: 1,
    score: 1,
    comment: 'Smoke test comment',
  })
  const titleAfter = await api.getTitleById(1)
  const profileAfter = await api.getProfile(PLAYER_ONE_ID)
  assert.ok(titleAfter && profileAfter)
  assert.notEqual(titleAfter.average_score, titleBefore.average_score)
  assert.equal(titleAfter.ratings_count, titleBefore.ratings_count)
  assert.equal(profileAfter.rank_points, 12)
  console.log('rating: average recalculated, rank stable on update')

  const list = await api.createTopList({
    userId: PLAYER_ONE_ID,
    title: 'Smoke test top',
    description: 'Three games',
    isPublic: true,
    titleIds: [1, 2, 3],
  })
  assert.equal(list.items.length, 3)
  assert.deepEqual(
    list.items.map((item) => item.position),
    [1, 2, 3],
  )
  const privateList = await api.getTopList(4)
  assert.equal(privateList, null)
  const ownPrivateList = await api.getTopList(4, PLAYER_ONE_ID)
  assert.ok(ownPrivateList)
  console.log('top lists: created, positions correct, private access enforced')

  await api.deleteTopList(list.id, PLAYER_ONE_ID)
  const ownLists = await api.getMyTopLists(PLAYER_ONE_ID)
  assert.ok(!ownLists.some((item) => item.id === list.id))
  console.log('top lists: deleted')

  const signup = await api.signUpDemo({
    email: 'smoke@example.com',
    username: 'SmokeTester',
  })
  assert.equal(signup.error, null)
  const session = await api.getProfile((await api.getMyRatings(PLAYER_ONE_ID))[0].user_id)
  assert.ok(session)
  const loggedOut = await api.signInDemo('missing@example.com')
  assert.ok(loggedOut.error)
  console.log('auth: signup and demo sign-in paths work')

  const stats = await api.getCommunityStats()
  assert.equal(stats.titles, 40)
  assert.ok(stats.ratings > 100)
  console.log(`stats: ${stats.titles} titles, ${stats.ratings} ratings`)

  console.log('ALL DEMO API CHECKS PASSED')
} finally {
  await server.close()
}
