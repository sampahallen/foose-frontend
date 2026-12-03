import type { PointerEventHandler, ReactNode } from 'react'

export const listingButtonClass = 'min-h-10 rounded-lg border border-foose-border bg-foose-surface px-3 text-sm font-bold text-foose-text disabled:opacity-50'

export function ListingPin({ x, y, children, onClick, hidden = false, preview, onPointerEnter, onPointerLeave }: {
  x: number
  y: number
  children: ReactNode
  onClick: () => void
  hidden?: boolean
  preview?: ReactNode
  onPointerEnter?: PointerEventHandler<HTMLDivElement>
  onPointerLeave?: PointerEventHandler<HTMLDivElement>
}) {
  const belowPoint = y < 0.5
  const horizontalAnchor = `${x * 100}%`

  return (
    <div
      className={`group/listing-pin absolute w-max max-w-[85%] transition-opacity duration-300 motion-reduce:transition-none ${preview ? 'z-30' : 'z-10'} ${hidden ? 'pointer-events-none opacity-0' : 'pointer-events-auto opacity-100'}`}
      data-finspo-listing-pin
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      style={{
        left: horizontalAnchor,
        top: `${y * 100}%`,
        transform: `translate(-${horizontalAnchor}, ${belowPoint ? '6px' : 'calc(-100% - 6px)'})`,
      }}
    >
      <button className="block max-w-full truncate rounded-md bg-black px-2 py-1 text-xs font-bold text-white opacity-30 shadow transition-opacity duration-300 group-hover/listing-pin:opacity-50 motion-reduce:transition-none enabled:cursor-pointer" disabled={hidden} onClick={onClick} type="button">
        {children}
      </button>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute h-[6px] w-3 -translate-x-1/2 bg-black opacity-30 transition-opacity duration-300 group-hover/listing-pin:opacity-50 motion-reduce:transition-none ${belowPoint
          ? 'bottom-full [clip-path:polygon(50%_0,100%_100%,0_100%)]'
          : 'top-full [clip-path:polygon(0_0,100%_0,50%_100%)]'}`}
        style={{ left: horizontalAnchor }}
      />
      {preview && !hidden && (
        <div className={`absolute ${belowPoint ? 'top-full' : 'bottom-full'}`}
          style={{ left: horizontalAnchor, transform: `translateX(-${horizontalAnchor})` }}>
          {preview}
        </div>
      )}
    </div>
  )
}
