import 'fake-indexeddb/auto'
import { deleteDatabase } from '../lib/storage.ts'

afterEach(async () => {
  await deleteDatabase()
})
