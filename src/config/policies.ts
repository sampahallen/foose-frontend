export type PublishedPolicy = {
  path: '/terms' | '/privacy' | '/refund-policy'
  title: string
  provisional?: boolean
  sections: readonly { heading: string; paragraphs: readonly string[] }[]
}

export const publishedPolicies: readonly PublishedPolicy[] = [
  {
    path: '/terms',
    title: 'Terms of Service',
    provisional: true,
    sections: [
      {
        heading: 'Using Foose',
        paragraphs: [
          'Foose is a marketplace where buyers can discover second-hand fashion and sellers can list items through DigiShops. Keep your account information accurate and your sign-in credentials private.',
          'Use listings, messages, and community posts responsibly. Do not impersonate others, harass members, or post misleading listings.',
        ],
      },
      {
        heading: 'Buying and selling',
        paragraphs: [
          'Review the listing, total price, and delivery or pickup details before paying. Sellers should accurately describe an item’s condition, disclose known flaws, and follow the order’s delivery or pickup arrangements.',
          'Opening a DigiShop requires email and identity verification. If an order goes wrong, use the report option in its order details when available.',
        ],
      },
    ],
  },
  {
    path: '/privacy',
    title: 'Privacy Policy',
    provisional: true,
    sections: [
      {
        heading: 'Information used on Foose',
        paragraphs: [
          'Foose uses account and profile information to operate your account. Listings, messages, and community posts support the features where you create them. Public profiles, listings, and public posts can be viewed by other visitors.',
          'Order information, including delivery or pickup details, is used to fulfil orders and resolve order issues. Relevant details are available to the buyer and seller through their order. Seller identity information is used for verification.',
        ],
      },
      {
        heading: 'Your account and browser',
        paragraphs: [
          'You can update your profile and find account deactivation or deletion options in Settings. Foose uses browser storage for features such as sign-in state and your cart.',
        ],
      },
    ],
  },
  {
    path: '/refund-policy',
    title: 'Refund Policy',
    provisional: true,
    sections: [
      {
        heading: 'Requesting a refund',
        paragraphs: [
          'Sign in, go to My orders, and open the affected order. If the report option is available, explain what happened and select Full refund as the requested outcome if that is how you want the issue resolved.',
          'A refund request is reviewed through the order report. You can return to the order details to view your submitted report and follow its status.',
        ],
      },
      {
        heading: 'Following a refund',
        paragraphs: [
          'When a full refund is issued through the protected order payment flow, it is sent to the original payment method. Check the order details for updates if a refund is pending or needs attention.',
        ],
      },
    ],
  },
]

export function findPublishedPolicy(pathname: string) {
  return publishedPolicies.find(({ path }) => pathname === path || pathname === `${path}/`)
}
