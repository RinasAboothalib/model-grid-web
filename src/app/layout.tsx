import type { Metadata } from "next"
import "../index.css"

const title = "Model Grid | Commercial Model Agency, Colombo"
const description =
  "Model Grid is a commercial model agency in Colombo, Sri Lanka. The right talent for the right production."

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description },
  icons: { icon: "/assets/logo.jpg" },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Dancing+Script:wght@600;700&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,400;1,600;1,700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  )
}
