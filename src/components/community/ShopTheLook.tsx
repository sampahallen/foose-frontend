import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { BsCartPlus, BsCartX } from 'react-icons/bs'
import { IoBagHandleOutline } from 'react-icons/io5'
import { useApiResource } from '../../hooks/useApiResource'
import { useCart } from '../../hooks/useCart'
import { apiGet } from '../../lib/api'
import type { FinspoListingTag, Listing } from '../../types/api'
import { formatMoney, getListingImage, getShop } from '../../utils/format'
import { navigateTo, withBasePath } from '../../utils/navigation'
import { Dialog } from '../forms/Dialog'
import { SafeImage } from '../ui/SafeImage'
import { FinspoMediaCarousel } from './FinspoMediaCarousel'
import { ListingPin } from './FinspoListingPins'

type Look = { tags: FinspoListingTag[]; listings: Listing[] }

export function ShopTheLook({ postId, userId, alt, images, onActiveImageLoad }: {
  postId: string
  userId?: string
  alt: string
  images: string[]
  onActiveImageLoad: (image: { height: number; url: string; width: number }) => void
}) {
  const path = `/community/gallery/${postId}/shop-the-look`
  const resource = useApiResource<Look>(path)
  const [look, setLook] = useState<Look>()
  const [open, setOpen] = useState(false)
  const [focusedListing, setFocusedListing] = useState('')
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [previewId, setPreviewId] = useState('')
  const [revealedPhoto, setRevealedPhoto] = useState('')
  const activePhoto = useRef('')
  const tagsRevealedByTouch = useRef(false)
  const timer = useRef<number | undefined>(undefined)
  const confirmationTimer = useRef<number | undefined>(undefined)
  const requestPending = useRef(false)
  const { addListing, items, removeItem } = useCart()
  const current = look || resource.data
  const activeRow = useRef<HTMLLIElement | null>(null)

  useEffect(() => () => {
    window.clearTimeout(timer.current)
    window.clearTimeout(confirmationTimer.current)
  }, [])
  useEffect(() => {
    if (open && focusedListing) activeRow.current?.scrollIntoView?.({ block: 'nearest' })
  }, [focusedListing, open])

  function showConfirmation(text: string) {
    window.clearTimeout(confirmationTimer.current)
    setConfirmation(text)
    confirmationTimer.current = window.setTimeout(() => setConfirmation(''), 5000)
  }

  async function refresh(listingId?: string) {
    if (requestPending.current) return
    requestPending.current = true
    setPending(true)
    setMessage('')
    try {
      const latest = await apiGet<Look>(path)
      setLook(latest)
      if (listingId) {
        const listing = latest.listings.find((item) => item._id === listingId)
        if (!listing) setMessage('This listing is no longer available.')
        else if (addListing(listing)) showConfirmation(`${listing.title} was added to your cart.`)
        else setMessage('You cannot add your own listing to your cart.')
      }
    } catch {
      setMessage('Could not check listing availability. Try again.')
    } finally {
      requestPending.current = false
      setPending(false)
    }
  }

  function openLook(listingId = '') {
    setPreviewId('')
    setFocusedListing(listingId)
    setOpen(true)
    void refresh()
  }

  return (
    <>
      <FinspoMediaCarousel
        alt={alt}
        className="finspo-detail-image w-full rounded-none bg-foose-surface-mid py-[5px] md:h-full md:self-stretch"
        images={images}
        onActiveImageLoad={(image) => {
          if (activePhoto.current !== image.url) {
            if (activePhoto.current) {
              setRevealedPhoto('')
              setPreviewId('')
            }
            activePhoto.current = image.url
          }
          onActiveImageLoad(image)
        }}
        surface="detail"
        onPhotoActivate={(imageUrl, pointerType) => {
          const touch = pointerType === 'touch' || pointerType === 'pen' ||
            (!pointerType && window.matchMedia?.('(hover: none) and (pointer: coarse)').matches)
          if (!touch) return true
          if (!current?.tags?.some((tag) => tag.imageUrl === imageUrl)) return false
          window.clearTimeout(timer.current)
          setPreviewId('')
          tagsRevealedByTouch.current = true
          setRevealedPhoto((photo) => photo === imageUrl ? '' : imageUrl)
          return true
        }}
        onPhotoPointerActivity={(imageUrl, event) => {
          if (event.pointerType !== 'mouse' || (event.target as Element).closest('[data-finspo-listing-pin]')) return
          tagsRevealedByTouch.current = false
          const bounds = event.currentTarget.querySelector('[data-finspo-photo-bounds]')?.getBoundingClientRect()
          window.clearTimeout(timer.current)
          if (!bounds || event.clientX < bounds.left || event.clientX > bounds.right ||
              event.clientY < bounds.top || event.clientY > bounds.bottom) {
            setRevealedPhoto('')
            return
          }
          setRevealedPhoto(imageUrl)
          timer.current = window.setTimeout(() => setRevealedPhoto(''), 1500)
        }}
        onPhotoPointerLeave={(pointerType) => {
          if (pointerType !== 'mouse') return
          window.clearTimeout(timer.current)
          setRevealedPhoto('')
          setPreviewId('')
        }}
        renderPhotoOverlay={(imageUrl) => (
          <>
            {current?.tags?.filter((tag) => tag.imageUrl === imageUrl).map((tag) => {
              const listing = current.listings.find((item) => item._id === tag.listingId)
              if (!listing) return null
              const owner = getShop(listing)?.ownerId
              const own = Boolean(userId && (typeof owner === 'string' ? owner : owner?._id) === userId)
              const inCart = items.some((item) => item.listingId === listing._id)
              return (
                <ListingPin
                  key={tag.listingId}
                  x={tag.x}
                  y={tag.y}
                  hidden={revealedPhoto !== imageUrl}
                  onClick={() => {
                    if (tagsRevealedByTouch.current) {
                      navigateTo(`/listing/${tag.listingId}`)
                      return
                    }
                    openLook(tag.listingId)
                  }}
                  onPointerEnter={(event) => {
                    if (event.pointerType !== 'mouse') return
                    window.clearTimeout(timer.current)
                    setPreviewId(tag.listingId)
                  }}
                  onPointerLeave={(event) => {
                    if (event.pointerType !== 'mouse') return
                    setPreviewId('')
                    window.clearTimeout(timer.current)
                    timer.current = window.setTimeout(() => setRevealedPhoto(''), 1500)
                  }}
                  preview={previewId === tag.listingId && (
                    <div className="relative aspect-square w-[min(7rem,70cqw,calc(50cqh-34px))] overflow-hidden rounded-lg bg-foose-surface opacity-85 shadow-lg">
                      <a aria-label={`View ${listing.title}`} className="absolute inset-0 block" href={withBasePath(`/listing/${listing._id}`)}>
                        <SafeImage alt="" className="size-full object-cover" src={getListingImage(listing)} />
                      </a>
                      {!own && (
                        <button
                          className={`absolute inset-x-0 bottom-0 min-h-9 px-2 text-xs font-bold transition-colors enabled:cursor-pointer ${inCart ? 'bg-foose-surface text-foose-muted' : 'bg-blue-600 text-white enabled:hover:bg-blue-700 disabled:bg-blue-500'}`}
                          disabled={pending || inCart}
                          onClick={() => void refresh(listing._id)}
                          type="button"
                        >
                          {inCart ? 'In cart' : 'Add to cart'}
                        </button>
                      )}
                    </div>
                  )}
                >
                  {listing.title}
                </ListingPin>
              )
            })}
          </>
        )}
        controls={<>
          {!open && message && <p role="status" className="pointer-events-none absolute right-3 top-10 z-40 max-w-[80%] rounded-lg bg-black/90 px-3 py-2 text-sm text-white">{message}</p>}
          {Boolean(current?.listings?.length) && <button aria-label="Shop the Look" className="absolute bottom-3 left-3 z-20 grid size-11 cursor-pointer place-items-center rounded-full bg-black/75 text-white" type="button" onClick={() => openLook()}>
            <IoBagHandleOutline aria-hidden="true" size={20} />
          </button>}
        </>}
      />
      {confirmation && createPortal(
        <p className="pointer-events-none fixed right-3 top-3 z-[11000] max-w-[min(24rem,calc(100vw-1.5rem))] rounded-lg bg-black/90 px-4 py-3 text-sm text-white shadow-lg" role="status">
          {confirmation}
        </p>,
        document.body,
      )}
      <Dialog open={open} onClose={() => setOpen(false)} title="Shop the Look">
        {pending && <p role="status">Checking availability…</p>}
        {message && <p className="my-2" role="status">{message}</p>}
        {!pending && !current?.listings?.length && <p>No tagged listings are currently available.</p>}
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(0,7.5rem))] justify-center gap-2 xl:pointer-fine:block xl:pointer-fine:divide-y xl:pointer-fine:divide-foose-border">
          {current?.listings?.map((listing) => {
            const owner = getShop(listing)?.ownerId
            const own = Boolean(userId && (typeof owner === 'string' ? owner : owner?._id) === userId)
            const inCart = items.some((item) => item.listingId === listing._id)
            return (
              <li className={`relative flex min-w-0 flex-col overflow-hidden rounded-lg border [container-type:inline-size] xl:pointer-fine:[container-type:normal] border-foose-border bg-foose-surface shadow-sm transition-colors xl:pointer-fine:grid xl:pointer-fine:grid-cols-[minmax(0,1fr)_auto] xl:pointer-fine:items-center xl:pointer-fine:gap-3 xl:pointer-fine:overflow-visible xl:pointer-fine:rounded-none xl:pointer-fine:border-x-0 xl:pointer-fine:border-b-0 xl:pointer-fine:px-2 xl:pointer-fine:py-3 xl:pointer-fine:shadow-none ${listing._id === focusedListing ? 'border-accent bg-accent-light hover:bg-accent/15' : 'hover:bg-foose-surface-low'}`}
                key={listing._id} ref={listing._id === focusedListing ? activeRow : undefined}>
                <a aria-label={`View ${listing.title}`} className="group flex min-w-0 flex-1 flex-col xl:pointer-fine:flex-row xl:pointer-fine:items-center xl:pointer-fine:gap-3 xl:pointer-fine:rounded-lg" href={withBasePath(`/listing/${listing._id}`)}>
                  <SafeImage className="aspect-square w-full shrink-0 object-cover xl:pointer-fine:size-16 xl:pointer-fine:rounded-lg" src={getListingImage(listing)} alt="" />
                  <div className="min-w-0 p-2 xl:pointer-fine:p-0">
                    <p className="break-words text-sm font-semibold text-foose-text group-hover:underline">{listing.title}</p>
                    <p className="absolute inset-x-0 top-[calc(100cqw-1.75rem)] flex h-7 items-center justify-center bg-black/70 text-xs font-bold tabular-nums text-white xl:pointer-fine:static xl:pointer-fine:mt-1 xl:pointer-fine:block xl:pointer-fine:h-auto xl:pointer-fine:bg-transparent xl:pointer-fine:text-sm xl:pointer-fine:text-foose-text">{formatMoney(listing.price, listing.currency)}</p>
                  </div>
                </a>
                <button
                  aria-label={inCart ? `Remove ${listing.title} from cart` : `Add ${listing.title} to cart`}
                  className={`grid h-11 w-full shrink-0 place-items-center border-t transition-colors xl:pointer-fine:size-11 xl:pointer-fine:rounded-full xl:pointer-fine:border enabled:cursor-pointer enabled:hover:border-blue-600 xl:pointer-fine:disabled:opacity-50 ${own ? 'xl:pointer-fine:hidden' : ''} ${inCart ? 'border-accent bg-accent-light text-accent enabled:hover:bg-blue-600 enabled:hover:text-white' : 'border-blue-600 bg-blue-600 text-white enabled:hover:bg-blue-700 disabled:border-blue-500 disabled:bg-blue-500'}`}
                  disabled={pending || own}
                  title={own ? 'This is your listing' : undefined}
                  onClick={() => {
                    if (!inCart) {
                      void refresh(listing._id)
                      return
                    }
                    removeItem(listing._id)
                    showConfirmation(`${listing.title} was removed from your cart.`)
                  }}
                  type="button"
                >
                  <span className="text-xs font-bold xl:pointer-fine:hidden">{inCart ? 'Remove' : 'Add to cart'}</span>
                  <span className="hidden xl:pointer-fine:inline-flex">
                    {inCart ? <BsCartX aria-hidden="true" size={20} /> : <BsCartPlus aria-hidden="true" size={20} />}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </Dialog>
    </>
  )
}
