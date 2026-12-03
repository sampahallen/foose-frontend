import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, expect, it, vi } from 'vitest'
import { useImagePreviewStore } from '../../stores/imagePreviewStore'
import * as navigation from '../../utils/navigation'
import { ShopTheLook } from './ShopTheLook'

const { addListing, look, cart } = vi.hoisted(() => ({
  addListing: vi.fn(() => true),
  cart: { items: [] as { listingId: string }[], removeItem: vi.fn() },
  look: {
    tags: [{ imageUrl: 'photo.jpg', listingId: 'listing', x: 0.5, y: 0.5 }],
    listings: [{ _id: 'listing', title: 'Blue jacket', status: 'active', type: 'retail', price: 5000 }],
  },
}))
vi.mock('../../hooks/useCart', () => ({ useCart: () => ({ addListing, ...cart }) }))
vi.mock('../../hooks/useApiResource', () => ({ useApiResource: () => ({ data: look }) }))
vi.mock('../../lib/api', () => ({ apiGet: vi.fn(async () => look) }))

beforeEach(() => {
  cart.items = []
  vi.clearAllMocks()
})

it('reveals photo pins while the pointer is active and adds a listing in the dialog', async () => {
  render(<ShopTheLook postId="post" alt="Look" images={['photo.jpg']} onActiveImageLoad={vi.fn()} />)
  const image = screen.getByRole('img')
  Object.defineProperties(image, { naturalWidth: { value: 800 }, naturalHeight: { value: 1200 } })
  fireEvent.load(image)
  const pin = screen.getByRole('button', { name: 'Blue jacket' })
  const slide = image.closest('[aria-roledescription="slide"]')!
  vi.spyOn(slide.querySelector('[data-finspo-photo-bounds]')!, 'getBoundingClientRect')
    .mockReturnValue(DOMRect.fromRect({ width: 100, height: 100 }))
  function movePointer(type: string, clientX = 50, target = slide) {
    const event = new MouseEvent(type, { bubbles: true, clientX, clientY: 50 })
    Object.defineProperty(event, 'pointerType', { value: 'mouse' })
    fireEvent(target, event)
  }
  vi.useFakeTimers()
  try {
    movePointer('pointerover')
    expect(pin).toBeEnabled()
    act(() => vi.advanceTimersByTime(1000))
    movePointer('pointermove')
    act(() => vi.advanceTimersByTime(1499))
    expect(pin).toBeEnabled()
    act(() => vi.advanceTimersByTime(1))
    expect(pin).toBeDisabled()

    movePointer('pointermove')
    expect(pin).toBeEnabled()
    movePointer('pointermove', 101)
    expect(pin).toBeDisabled()

    movePointer('pointermove')
    expect(pin).toBeEnabled()
    movePointer('pointerout')
    expect(pin).toBeDisabled()

    movePointer('pointermove')
    movePointer('pointerover', 50, pin)
    act(() => vi.advanceTimersByTime(1500))
    expect(screen.getByRole('button', { name: 'Add to cart' })).toBeEnabled()
    expect(screen.getByRole('link', { name: 'View Blue jacket' })).toHaveAttribute('href', '/listing/listing')
  } finally {
    vi.useRealTimers()
  }
  fireEvent.click(screen.getByRole('button', { name: 'Add to cart' }))
  await waitFor(() => expect(addListing).toHaveBeenCalledTimes(1))
  expect(screen.getByText('Blue jacket was added to your cart.').parentElement).toBe(document.body)
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Shop the Look' }))
  expect(screen.getByRole('link', { name: 'View Blue jacket' })).toHaveAttribute('href', '/listing/listing')
  const add = screen.getByRole('button', { name: 'Add Blue jacket to cart' })
  await waitFor(() => expect(add).toBeEnabled())
  fireEvent.click(add)
  await waitFor(() => expect(addListing).toHaveBeenNthCalledWith(2, look.listings[0]))
  expect(screen.getByRole('dialog', { name: 'Shop the Look' })).toBeInTheDocument()
})

it('uses the remove cart control for a listing already in the cart', async () => {
  cart.items = [{ listingId: 'listing' }]
  render(<ShopTheLook postId="post" alt="Look" images={['photo.jpg']} onActiveImageLoad={vi.fn()} />)
  fireEvent.click(screen.getByRole('button', { name: 'Shop the Look' }))
  const remove = screen.getByRole('button', { name: 'Remove Blue jacket from cart' })
  await waitFor(() => expect(remove).toBeEnabled())
  vi.useFakeTimers()
  try {
    fireEvent.click(remove)
    expect(cart.removeItem).toHaveBeenCalledWith('listing')
    expect(addListing).not.toHaveBeenCalled()
    const message = 'Blue jacket was removed from your cart.'
    expect(screen.getByText(message).parentElement).toBe(document.body)
    act(() => vi.advanceTimersByTime(4999))
    expect(screen.getByText(message)).toBeInTheDocument()
    act(() => vi.advanceTimersByTime(1))
    expect(screen.queryByText(message)).not.toBeInTheDocument()
  } finally {
    vi.useRealTimers()
  }
})

it('toggles shopping tags when a tagged photo is tapped', () => {
  render(<ShopTheLook postId="post" alt="Look" images={['photo.jpg']} onActiveImageLoad={vi.fn()} />)
  const image = screen.getByRole('img')
  Object.defineProperties(image, { naturalWidth: { value: 800 }, naturalHeight: { value: 1200 } })
  fireEvent.load(image)
  const pin = screen.getByRole('button', { name: 'Blue jacket' })
  const photo = screen.getByRole('button', { name: 'Open Look image 1' })
  function tapPhoto() {
    const pointerDown = new MouseEvent('pointerdown', { bubbles: true })
    Object.defineProperty(pointerDown, 'pointerType', { value: 'touch' })
    fireEvent(photo, pointerDown)
    fireEvent.click(photo, { detail: 1 })
  }

  expect(pin).toBeDisabled()
  tapPhoto()
  expect(pin).toBeEnabled()
  tapPhoto()
  expect(pin).toBeDisabled()
  tapPhoto()
  const navigate = vi.spyOn(navigation, 'navigateTo').mockReturnValue(true)
  try {
    fireEvent.click(pin)
    expect(navigate).toHaveBeenCalledWith('/listing/listing')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  } finally {
    navigate.mockRestore()
  }
})

it('does not open the photo preview from a desktop click', () => {
  useImagePreviewStore.getState().closePreview()
  render(<ShopTheLook postId="post" alt="Look" images={['photo.jpg']} onActiveImageLoad={vi.fn()} />)
  const photo = screen.getByRole('button', { name: 'Open Look image 1' })
  const pointerDown = new MouseEvent('pointerdown', { bubbles: true })
  Object.defineProperty(pointerDown, 'pointerType', { value: 'mouse' })
  fireEvent(photo, pointerDown)
  fireEvent.click(photo, { detail: 1 })
  expect(useImagePreviewStore.getState().items).toHaveLength(0)
})
