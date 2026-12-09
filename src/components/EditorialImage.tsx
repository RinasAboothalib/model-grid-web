import * as React from "react"
import { useDampedParallax, useReveal } from "@/lib/motion"

interface EditorialImageProps {
  src: string
  alt: string
  className?: string
  imgClassName?: string
  objectFit?: "cover" | "contain"
  objectPosition?: string
  parallaxRange?: number
  priority?: boolean
  curtain?: boolean
}

export default function EditorialImage({
  src,
  alt,
  className = "",
  imgClassName = "",
  objectFit = "cover",
  objectPosition = "50% 25%",
  parallaxRange = 14,
  priority = false,
  curtain = true,
}: EditorialImageProps) {
  const containerRef = React.useRef<HTMLDivElement | null>(null)
  const imgRef = React.useRef<HTMLImageElement | null>(null)
  const [loaded, setLoaded] = React.useState(false)
  const [failed, setFailed] = React.useState(false)
  const { ref: revealRef, visible } = useReveal(0.1)

  const scaleBoost = objectFit === "contain" || parallaxRange <= 0 ? 1 : 1.07
  useDampedParallax(containerRef, imgRef, objectFit === "contain" ? Math.min(8, parallaxRange) : parallaxRange, scaleBoost)

  const setRefs = React.useCallback(
    (node: HTMLDivElement | null) => {
      containerRef.current = node
      revealRef.current = node
    },
    [revealRef],
  )

  return (
    <div
      ref={setRefs}
      data-visible={curtain ? (visible ? "true" : "false") : "true"}
      className={
        "relative overflow-hidden bg-sand " +
        (curtain ? "curtain-frame " : "") +
        className
      }
    >
      <div
        aria-hidden="true"
        className={
          "absolute inset-0 flex items-center justify-center bg-gradient-to-br from-sand via-cream to-[#e4d5c3] transition-opacity duration-500 " +
          (loaded && !failed ? "opacity-0 pointer-events-none" : "opacity-100")
        }
      >
        <span className="font-serif text-xl italic tracking-tight text-char/45">Model Grid</span>
      </div>

      {!failed && (
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          draggable={false}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          style={{ objectPosition }}
          className={
            "h-full w-full will-change-transform transition-opacity duration-700 ease-out " +
            (objectFit === "contain" ? "object-contain " : "object-cover ") +
            (loaded ? "opacity-100 " : "opacity-0 ") +
            imgClassName
          }
        />
      )}
    </div>
  )
}
