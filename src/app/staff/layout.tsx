import { Manrope } from "next/font/google"

const font = Manrope({ subsets: ["latin"] })

// The dashboard reads better in one clean sans than in the public site's display serif.
export default function StaffLayout({ children }: { children: React.ReactNode }) {
  return <div className={font.className + " staff"}>{children}</div>
}
