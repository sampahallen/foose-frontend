import { FaInstagram, FaTiktok, FaXTwitter } from 'react-icons/fa6'
import { MdArrowUpward } from 'react-icons/md'
import whiteLogo from '../../assets/foose-logo-white.png'
import { publishedPolicies } from '../../config/policies'
import { useAuth } from '../../hooks/useAuth'
import { withBasePath } from '../../utils/navigation'

function scrollToTop() {
  window.scrollTo({ behavior: 'smooth', top: 0 })
}

export function Footer() {
  const { status, user } = useAuth()
  const showOpenShop = status === 'guest' || (status === 'authenticated' && !user?.hasShop)
  const groups = [
    {
      title: 'Explore Foose',
      links: [
        ['Fresh Drops', '/fresh-drops'],
        ['Bale Wholesale', '/bales'],
        ['DigiShops', '/digishops'],
        ['Events', '/community?tab=events'],
        ['Finspo', '/community?tab=finspo&scope=public'],
      ],
    },
    {
      title: 'Buy & Sell',
      links: [
        ...(showOpenShop ? [['Open a DigiShop', '/open-shop']] : []),
        ['Selling on Foose', '/selling-on-foose'],
        ['Buying on Foose', '/buying-on-foose'],
      ],
    },
    {
      title: 'Support',
      links: [['Help Center', '/help']],
    },
    {
      title: 'Company',
      links: [
        ['About Us', '/about'],
        ['Blog', '/blog'],
        ['FAQs', '/faqs'],
        ['Contact Us', '/contact'],
      ],
    },
  ]
  const year = new Date().getFullYear()
  const socialLinks = [
    { Icon: FaTiktok, label: 'TikTok', url: 'https://www.tiktok.com/' },
    { Icon: FaInstagram, label: 'Instagram', url: 'https://www.instagram.com/' },
    { Icon: FaXTwitter, label: 'X', url: 'https://x.com/' },
  ]

  return (
    <footer className="mt-16 overflow-hidden border-t-0 bg-[radial-gradient(circle_at_85%_0%,rgb(55_77_204/28%),transparent_38%),linear-gradient(130deg,#101735,#151f52_70%,#1d2d78)] text-sm text-white/70">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 pb-[calc(2.5rem+var(--foose-bottom-nav-inset))] pt-10 sm:gap-12 sm:px-5 sm:pt-12 md:px-6 lg:max-w-[1440px] lg:gap-18 lg:px-9 lg:pt-19 lg:pb-8">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:justify-between lg:gap-[72px]">
          <div className="flex max-w-sm flex-col gap-3 lg:max-w-[330px] lg:gap-[18px]">
            <img alt="Foose" className="h-auto w-28 sm:w-[120px] lg:w-[132px]" src={whiteLogo} />
            <p className="text-sm leading-[1.8] text-white/65 lg:text-[15px]">Ghana&apos;s second-hand fashion hub. Curated, authenticated, delivered.</p>
            <nav aria-label="Social media">
              <ul className="flex flex-wrap gap-2">
                {socialLinks.map(({ Icon, label, url }) => (
                  <li key={label}>
                    <a
                      aria-label={label}
                      className="inline-flex size-11 items-center justify-center rounded-full text-lg text-white/80 transition hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                      href={url}
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      <Icon aria-hidden />
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4 sm:gap-8 xl:gap-12">
            {groups.map((group) => (
              <nav aria-label={group.title} className="flex min-w-0 flex-col gap-3.5 lg:gap-[22px]" key={group.title}>
                <h2 className="text-[11px] font-bold uppercase tracking-[0.17em] text-white">{group.title}</h2>
                <ul className="flex flex-col gap-2.5 lg:gap-[15px]">
                  {group.links.map(([label, href]) => (
                    <li key={label}>
                      <a
                        className="text-sm text-white/70 underline-offset-4 transition hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                        href={withBasePath(href)}
                      >
                        {label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <button
            className="inline-flex items-center gap-2.5 self-end rounded-full border border-white/25 px-4 py-2.5 text-xs font-semibold text-white transition hover:border-white hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            onClick={scrollToTop}
            type="button"
          >
            Back to top
            <MdArrowUpward aria-hidden className="text-sm" />
          </button>
          <div className="flex flex-col gap-4 border-t border-white/20 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-white/50">&copy; {year} Foose. All rights reserved.</p>
            {publishedPolicies.length > 0 && (
              <nav aria-label="Policies">
                <ul className="flex flex-wrap gap-x-5 gap-y-1">
                  {publishedPolicies.map(({ title, path }) => (
                    <li key={path}>
                      <a
                        className="inline-flex min-h-6 items-center text-xs text-white/70 underline-offset-4 hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                        href={withBasePath(path)}
                      >
                        {title}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
          </div>
        </div>
      </div>
    </footer>
  )
}
