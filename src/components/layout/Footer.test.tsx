import { render, screen, within } from '@testing-library/react'
import { beforeEach, expect, it, vi } from 'vitest'
import { resolveRoute } from '../../utils/routes'
import { Footer } from './Footer'

const auth = vi.hoisted(() => ({
  status: 'guest',
  user: null as { hasShop: boolean } | null,
}))

vi.mock('../../hooks/useAuth', () => ({ useAuth: () => auth }))

beforeEach(() => {
  auth.status = 'guest'
  auth.user = null
})

it('links to distinct storefront destinations', () => {
  render(<Footer />)
  const footer = within(screen.getByRole('contentinfo'))
  expect(footer.getAllByRole('navigation').map((nav) => nav.getAttribute('aria-label'))).toEqual([
    'Social media', 'Explore Foose', 'Buy & Sell', 'Support', 'Company', 'Policies',
  ])
  const links = footer.getAllByRole('link').filter((link) => link.getAttribute('target') !== '_blank')
  expect(links.map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
    ['Fresh Drops', '/fresh-drops'],
    ['Bale Wholesale', '/bales'],
    ['DigiShops', '/digishops'],
    ['Events', '/community?tab=events'],
    ['Finspo', '/community?tab=finspo&scope=public'],
    ['Open a DigiShop', '/open-shop'],
    ['Selling on Foose', '/selling-on-foose'],
    ['Buying on Foose', '/buying-on-foose'],
    ['Help Center', '/help'],
    ['About Us', '/about'],
    ['Blog', '/blog'],
    ['FAQs', '/faqs'],
    ['Contact Us', '/contact'],
    ['Terms of Service', '/terms'],
    ['Privacy Policy', '/privacy'],
    ['Refund Policy', '/refund-policy'],
  ])
  for (const link of links) {
    const url = new URL((link as HTMLAnchorElement).href)
    expect(resolveRoute(url.pathname, url.search)).not.toBe('notFound')
  }
})

it('resolves About Us, the blog, and its shopping guide', () => {
  expect(resolveRoute('/about', '')).toBe('about')
  expect(resolveRoute('/blog', '')).toBe('blog')
  expect(resolveRoute('/blog/shopping-second-hand', '')).toBe('shoppingGuide')
  expect(resolveRoute('/blog/missing', '')).toBe('notFound')
})

it('resolves public Help and policy pages', () => {
  expect(resolveRoute('/help', '')).toBe('help')
  for (const path of ['/terms', '/privacy', '/refund-policy']) {
    expect(resolveRoute(path, '')).toBe('policy')
  }
})

it('places the policy links in the final footer row', () => {
  render(<Footer />)
  const footer = within(screen.getByRole('contentinfo'))
  const policies = footer.getByRole('navigation', { name: 'Policies' })
  expect(policies.parentElement?.lastElementChild).toBe(policies)
  expect(policies.previousElementSibling).toHaveTextContent('Foose. All rights reserved.')
  expect(policies.parentElement?.previousElementSibling).toBe(footer.getByRole('button', { name: 'Back to top' }))
})

it('renders accessible external links for social homepages', () => {
  render(<Footer />)
  const socials = within(screen.getByRole('navigation', { name: 'Social media' }))
  expect(socials.getByRole('link', { name: 'TikTok' })).toHaveAttribute('href', 'https://www.tiktok.com/')
  expect(socials.getByRole('link', { name: 'Instagram' })).toHaveAttribute('href', 'https://www.instagram.com/')
  expect(socials.getByRole('link', { name: 'X' })).toHaveAttribute('href', 'https://x.com/')
  for (const link of socials.getAllByRole('link')) {
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  }
})

it.each([false, true])('shows shop onboarding only to signed-in users without a shop (hasShop: %s)', (hasShop) => {
  auth.status = 'authenticated'
  auth.user = { hasShop }
  render(<Footer />)
  const link = screen.queryByRole('link', { name: 'Open a DigiShop' })
  if (hasShop) {
    expect(link).not.toBeInTheDocument()
  } else {
    expect(link).toHaveAttribute('href', '/open-shop')
  }
})
