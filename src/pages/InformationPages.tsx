import type { ReactNode } from 'react'
import { AppShell, ButtonLink } from '../components'
import type { PublishedPolicy } from '../config/policies'
import { useAuth } from '../hooks/useAuth'

function InformationPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <AppShell>
      <article className="mx-auto max-w-3xl space-y-8 py-4 sm:py-8">
        <h1 className="text-3xl font-black text-foose-text md:text-5xl">{title}</h1>
        {children}
      </article>
    </AppShell>
  )
}

function InformationSection({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <section className="space-y-3 border-t border-foose-border pt-5 leading-relaxed text-foose-muted">
      <h2 className="text-xl font-bold text-foose-text">{heading}</h2>
      {children}
    </section>
  )
}

export function HelpPage() {
  return (
    <InformationPage title="Help Center">
      <InformationSection heading="Delivery and pickup">
        <p>Open your order from My orders to see its delivery or pickup details. If the seller has added a tracking link, you can open it from the order details.</p>
        <ButtonLink to="/orders/history">My orders</ButtonLink>
      </InformationSection>
      <InformationSection heading="Problems with an order">
        <p>Open the affected order from My orders. If the report action is available, use it to describe the problem. You can view a submitted report from the order details.</p>
      </InformationSection>
      <InformationSection heading="Seller verification">
        <p>To open a DigiShop, sign in, verify your email, and follow the identity verification step in shop setup. If you’ve already submitted your details, shop setup will direct you to your verification status.</p>
        <ButtonLink to="/open-shop">Open a DigiShop</ButtonLink>
      </InformationSection>
    </InformationPage>
  )
}

export function PolicyPage({ policy }: { policy: PublishedPolicy }) {
  return (
    <InformationPage title={policy.title}>
      {policy.provisional && <p className="text-sm text-foose-muted">Provisional policy</p>}
      {policy.sections.map(({ heading, paragraphs }) => (
        <InformationSection heading={heading} key={heading}>
          {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </InformationSection>
      ))}
    </InformationPage>
  )
}

const shoppingGuideTitle = 'How to shop second-hand on Foose'

export function AboutPage() {
  return (
    <InformationPage title="About Us">
      <p className="text-lg leading-relaxed text-foose-muted">Foose is a Ghanaian marketplace for second-hand fashion. We bring together shoppers looking for their next find and local sellers giving clothes a second life.</p>
      <InformationSection heading="Discover local sellers">
        <p>Explore individual listings and visit DigiShops to see what each seller has in stock. If you buy in bulk, you can browse Bale Wholesale.</p>
        <ButtonLink to="/digishops">Explore DigiShops</ButtonLink>
      </InformationSection>
      <InformationSection heading="Find inspiration and events">
        <p>Discover outfit ideas in Finspo and find events in the Foose community.</p>
        <ButtonLink to="/community?tab=finspo&scope=public">Explore Finspo</ButtonLink>
      </InformationSection>
    </InformationPage>
  )
}

export function BlogPage() {
  return (
    <InformationPage title="Blog">
      <InformationSection heading={shoppingGuideTitle}>
        <p>Find sellers, check the details that matter for pre-owned clothing, and know what to review before checkout.</p>
        <ButtonLink to="/blog/shopping-second-hand">Read the shopping guide</ButtonLink>
      </InformationSection>
    </InformationPage>
  )
}

export function ShoppingGuidePage() {
  return (
    <InformationPage title={shoppingGuideTitle}>
      <InformationSection heading="Start with what you’re looking for">
        <p>Browse the marketplace for a specific item or try Fresh Drops to see recent listings. Visit a DigiShop if you want to see what else the same seller has listed.</p>
      </InformationSection>
      <InformationSection heading="Check fit and condition">
        <p>Sizing varies by brand. Compare any listed measurements with a similar piece you own, and look through the photos and description for signs of wear. Ask the seller about missing details before you buy.</p>
      </InformationSection>
      <InformationSection heading="Review delivery or pickup">
        <p>Check your order total and available delivery or pickup options before paying. After checkout, open My orders to follow your purchase.</p>
        <ButtonLink to="/browse">Browse Foose</ButtonLink>
      </InformationSection>
    </InformationPage>
  )
}

export function SellingGuidePage() {
  const { user } = useAuth()

  return (
    <InformationPage title="Selling on Foose">
      <InformationSection heading="Set up your DigiShop">
        <p>Sign in and verify your email and identity. In shop setup, add your shop details and payout information.</p>
        {user?.hasShop
          ? <ButtonLink to="/manage-shop">Manage your DigiShop</ButtonLink>
          : <ButtonLink to="/open-shop">Open a DigiShop</ButtonLink>}
      </InformationSection>
      <InformationSection heading="Create a listing">
        <p>Add clear photos, describe the item’s condition and any flaws, and include the size and price. Check the listing before publishing it.</p>
      </InformationSection>
      <InformationSection heading="Fulfil orders">
        <p>Open your shop’s orders to see what to send or prepare for pickup. Use the actions on each order to record dispatch or pickup as applicable.</p>
      </InformationSection>
    </InformationPage>
  )
}

export function BuyingGuidePage() {
  return (
    <InformationPage title="Buying on Foose">
      <InformationSection heading="Find an item">
        <p>Browse listings or visit a DigiShop. Check photos, sizing, and condition, and message the seller from the listing if you have a question.</p>
        <ButtonLink to="/browse">Browse listings</ButtonLink>
      </InformationSection>
      <InformationSection heading="Check out">
        <p>Add the item to your cart. Sign in and verify your email before checkout, then review the available delivery or pickup options and your order total before paying.</p>
      </InformationSection>
      <InformationSection heading="Follow your order">
        <p>Open My orders to see delivery or pickup details. If a problem comes up, open the order and use the report action when available.</p>
        <ButtonLink to="/orders/history">My orders</ButtonLink>
      </InformationSection>
    </InformationPage>
  )
}

export function FaqPage() {
  return (
    <InformationPage title="FAQs">
      <InformationSection heading="Can I browse before signing in?">
        <p>Yes. You can browse listings and DigiShops while signed out. Sign in and verify your email when you’re ready to check out.</p>
      </InformationSection>
      <InformationSection heading="What do I need to open a DigiShop?">
        <p>You’ll need a verified email address and identity verification. See the selling guide for the setup steps.</p>
        <ButtonLink to="/selling-on-foose">Selling on Foose</ButtonLink>
      </InformationSection>
      <InformationSection heading="Where can I request a refund?">
        <p>Open the affected order from My orders. If the report action is available, you can choose a full refund as the requested outcome.</p>
        <ButtonLink to="/refund-policy">Read the Refund Policy</ButtonLink>
      </InformationSection>
    </InformationPage>
  )
}

export function ContactPage() {
  return (
    <InformationPage title="Contact Us">
      <InformationSection heading="Questions for a seller">
        <p>Use Message seller on the item’s listing when available. If you already have a conversation with the seller, you can reopen it from your inbox.</p>
        <ButtonLink to="/inbox">Open inbox</ButtonLink>
      </InformationSection>
      <InformationSection heading="Report a problem with an order">
        <p>Open the affected order and use the report action when available. Include what happened and the outcome you’re requesting.</p>
        <ButtonLink to="/orders/history">My orders</ButtonLink>
      </InformationSection>
      <InformationSection heading="Help using Foose">
        <p>Find steps for tracking an order, arranging pickup, or completing seller verification in the Help Center.</p>
        <ButtonLink to="/help">Help Center</ButtonLink>
      </InformationSection>
    </InformationPage>
  )
}
