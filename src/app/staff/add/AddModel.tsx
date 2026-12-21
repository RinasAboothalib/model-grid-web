"use client"

import { useRouter } from "next/navigation"
import ModelSignup from "@/components/ModelSignup"

export default function AddModel() {
  const router = useRouter()
  return <ModelSignup staff onClose={() => router.push("/staff?tab=available")} />
}
