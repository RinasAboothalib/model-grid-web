import App from "@/App"
import { getApprovedModels } from "@/lib/server/models"

export const dynamic = "force-dynamic" // approved models change; photo links expire

export default async function Page() {
  return <App models={await getApprovedModels()} />
}
