import { useState } from 'react'
import type { FinspoListingTag, Listing } from '../../types/api'
import { useApiResource } from '../../hooks/useApiResource'
import { formatMoney, getListingImage } from '../../utils/format'
import { Dialog } from '../forms/Dialog'
import { SafeImage } from '../ui/SafeImage'
import { FinspoMediaCarousel } from './FinspoMediaCarousel'
import { ListingPin, listingButtonClass } from './FinspoListingPins'

type Position = Omit<FinspoListingTag, 'listingId'>

export function FinspoListingEditor({ alt, images, initialTagging = false, tags, onChange, postId }: {
  alt: string
  postId?: string
  images: string[]
  initialTagging?: boolean
  tags: FinspoListingTag[]
  onChange: (tags: FinspoListingTag[]) => void
}) {
  const [tagging, setTagging] = useState(initialTagging)
  const [position, setPosition] = useState<Position | null>(null)
  const [selected, setSelected] = useState<FinspoListingTag | null>(null)
  const [moving, setMoving] = useState<FinspoListingTag | null>(null)
  const [titles, setTitles] = useState<Record<string, string>>({})
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const savedLook = useApiResource<{ listings: Listing[] }>(postId && tags.length ? `/community/gallery/${postId}/shop-the-look` : null)
  const picker = useApiResource<{ listings: Listing[]; pages: number }>(
    position ? `/listings/me?status=active&type=retail&visibility=marketplace&page=${page}&search=${encodeURIComponent(search)}` : null,
  )

  function place(point: Position) {
    if (moving) {
      onChange(tags.map((tag) => tag === moving ? { ...point, listingId: moving.listingId } : tag))
      setMoving(null)
      setTagging(false)
      return
    }
    setSearch('')
    setPage(1)
    setPosition(point)
  }

  const photoTags = tags.filter((tag) => tag.imageUrl === position?.imageUrl)
  return (
    <>
      <button className={`${listingButtonClass} mb-2`} aria-pressed={tagging} type="button" onClick={() => {
        setTagging(!tagging)
        setMoving(null)
      }}>{tagging ? 'Done tagging' : 'Tag a listing'}</button>
      {tagging && <p className="mb-2 text-sm">Choose a spot on the photo{moving ? ' to move the pin' : ' to tag a listing'}.</p>}
      <FinspoMediaCarousel alt={alt} images={images} surface="detail" renderPhotoOverlay={(imageUrl) => {
        const pins = tags.filter((tag) => tag.imageUrl === imageUrl)
        const canPlace = tagging && (moving ? moving.imageUrl === imageUrl : pins.length < 5)
        return (
          <>
            {canPlace && <button
              aria-label={moving ? 'Move pin to the center of the photo' : 'Tag a listing at the center of the photo'}
              className="pointer-events-auto absolute inset-0 cursor-crosshair"
              type="button"
              onPointerDown={(event) => event.currentTarget.dataset.start = `${event.clientX},${event.clientY}`}
              onClick={(event) => {
                const rect = event.currentTarget.getBoundingClientRect()
                const [startX, startY] = (event.currentTarget.dataset.start || '').split(',').map(Number)
                if (event.detail && Math.hypot(event.clientX - startX, event.clientY - startY) > 8) return
                place({
                  imageUrl,
                  x: event.detail ? Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)) : 0.5,
                  y: event.detail ? Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height)) : 0.5,
                })
              }}
            />}
            {pins.map((tag, index) => (
              <ListingPin key={tag.listingId} x={tag.x} y={tag.y} onClick={() => setSelected(tag)}>
                {titles[tag.listingId] || savedLook.data?.listings?.find((listing) => listing._id === tag.listingId)?.title || `Listing ${index + 1}`}
              </ListingPin>
            ))}
          </>
        )
      }} />
      <Dialog open={Boolean(selected)} onClose={() => setSelected(null)} title="Edit listing tag">
        {selected && <div className="flex gap-2">
          <button className={listingButtonClass} type="button" onClick={() => {
            setMoving(selected)
            setTagging(true)
            setSelected(null)
          }}>Move pin</button>
          <button className={listingButtonClass} type="button" onClick={() => {
            onChange(tags.filter((tag) => tag !== selected))
            setSelected(null)
          }}>Remove tag</button>
        </div>}
      </Dialog>
      <Dialog open={Boolean(position)} onClose={() => setPosition(null)} title="Tag a listing">
        <label className="grid gap-1 text-sm font-bold">
          Search your listings
          <input className="rounded-lg border border-foose-border bg-foose-surface p-2" maxLength={120} value={search} onChange={(event) => {
            setSearch(event.target.value)
            setPage(1)
          }} />
        </label>
        {picker.initialLoading && <p role="status">Loading listings…</p>}
        {picker.error && <p role="alert">{picker.error} <button type="button" onClick={() => void picker.refetch()}>Retry</button></p>}
        {picker.data && !picker.data.listings.length && <p>No matching listings.</p>}
        <ul className="my-3 grid gap-2">
          {picker.data?.listings.map((listing) => (
            <li key={listing._id}>
              <button className={`${listingButtonClass} flex w-full items-center gap-3 py-2 text-left`} type="button" disabled={picker.refreshing || photoTags.some((tag) => tag.listingId === listing._id)} onClick={() => {
                if (!position || photoTags.length >= 5) return
                onChange([...tags, { ...position, listingId: listing._id }])
                setTitles({ ...titles, [listing._id]: listing.title })
                setPosition(null)
              }}>
                <SafeImage
                  alt=""
                  className="size-10 shrink-0 rounded-md object-cover"
                  fallback={null}
                  loading="lazy"
                  src={getListingImage(listing)}
                />
                <span className="min-w-0">
                  <span className="block break-words">{listing.title}</span>
                  <span className="block text-xs text-foose-muted">{formatMoney(listing.price, listing.currency)}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <div className="flex gap-2">
          {page > 1 && <button className={listingButtonClass} type="button" onClick={() => setPage(page - 1)}>Previous</button>}
          {page < (picker.data?.pages || 1) && <button className={listingButtonClass} type="button" onClick={() => setPage(page + 1)}>Next</button>}
        </div>
      </Dialog>
    </>
  )
}
