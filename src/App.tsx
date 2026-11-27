import { AuthRequired, ImagePreviewModal, RouteErrorBoundary } from './components'
import { useCurrentRoute } from './hooks/useCurrentRoute'
import {
  AdminDisputesPage,
  AdminKycDetailPage,
  AdminKycPage,
  AdminOverviewPage,
  AuthCallbackPage,
  BaleWholesalePage,
  BrowsePage,
  CartPage,
  CheckoutPage,
  CommunityEventFormPage,
  CommunityFinspoArchivedPage,
  CommunityFinspoDetailPage,
  CommunityFinspoFormPage,
  CommunityPage,
  EventDetailPage,
  EventManagementPage,
  DigiShopsPage,
  FreshDropsPage,
  HomePage,
  InboxPage,
  KycPage,
  ListingPromotionPage,
  LoginPage,
  NewListingPage,
  NotFoundPage,
  OpenShopPage,
  OrderConfirmedPage,
  OrderDetailPage,
  OrderReportPage,
  OrderManagementPage,
  PromotionReturnPage,
  ProfilePage,
  ProfileSettingsPage,
  RegisterPage,
  ResetPasswordPage,
  VerifyEmailPage,
  RetailDetailPage,
  SavedPage,
  SearchPage,
  SellerOverviewPage,
  SellerListingsPage,
  SellerSoldListingsPage,
  SettingsPage,
  ShopDraftListingsPage,
  ShopSettingsPage,
  ShopPage,
  SuggestedForYouPage,
  TopPicksPage,
  WalletPage,
} from './pages'
import { AboutPage, BlogPage, BuyingGuidePage, ContactPage, FaqPage, HelpPage, PolicyPage, SellingGuidePage, ShoppingGuidePage } from './pages/InformationPages'
import { findPublishedPolicy } from './config/policies'
import { resolveRoute } from './utils/routes'

function App() {
  const { pathname, search } = useCurrentRoute()

  let page

  switch (resolveRoute(pathname, search)) {
    case 'sellingGuide':
      page = <SellingGuidePage />
      break
    case 'buyingGuide':
      page = <BuyingGuidePage />
      break
    case 'faqs':
      page = <FaqPage />
      break
    case 'contact':
      page = <ContactPage />
      break
    case 'about':
      page = <AboutPage />
      break
    case 'blog':
      page = <BlogPage />
      break
    case 'shoppingGuide':
      page = <ShoppingGuidePage />
      break
    case 'help':
      page = <HelpPage />
      break
    case 'policy': {
      const policy = findPublishedPolicy(pathname)
      page = policy ? <PolicyPage policy={policy} /> : <NotFoundPage />
      break
    }
    case 'login':
      page = <LoginPage />
      break
    case 'authCallback':
      page = <AuthCallbackPage />
      break
    case 'register':
      page = <RegisterPage />
      break
    case 'resetPassword':
      page = <ResetPasswordPage />
      break
    case 'verifyEmail':
      page = <VerifyEmailPage />
      break
    case 'adminKyc':
      page = (
        <AuthRequired adminOnly>
          <AdminKycPage />
        </AuthRequired>
      )
      break
    case 'adminKycDetail':
      page = (
        <AuthRequired adminOnly>
          <AdminKycDetailPage />
        </AuthRequired>
      )
      break
    case 'adminDisputes':
      page = (
        <AuthRequired adminOnly>
          <AdminDisputesPage />
        </AuthRequired>
      )
      break
    case 'adminOverview':
      page = (
        <AuthRequired adminOnly>
          <AdminOverviewPage />
        </AuthRequired>
      )
      break
    case 'browse':
      page = <BrowsePage key={search} />
      break
    case 'search':
      page = <SearchPage key={search} />
      break
    case 'suggestedForYou':
      page = (
        <AuthRequired>
          <SuggestedForYouPage />
        </AuthRequired>
      )
      break
    case 'freshDrops':
      page = <FreshDropsPage />
      break
    case 'digishops':
      page = <DigiShopsPage />
      break
    case 'bales':
      page = <BaleWholesalePage key={search} />
      break
    case 'topPicks':
      page = <TopPicksPage />
      break
    case 'shop':
      page = <ShopPage />
      break
    case 'retailDetail':
      page = <RetailDetailPage />
      break
    case 'newListing':
    case 'editListing':
      page = (
        <AuthRequired verifiedOnly="listing">
          <NewListingPage />
        </AuthRequired>
      )
      break
    case 'community':
      page = <CommunityPage key={search} />
      break
    case 'eventDetail':
      page = <EventDetailPage />
      break
    case 'eventManage':
      page = (
        <AuthRequired>
          <EventManagementPage />
        </AuthRequired>
      )
      break
    case 'communityEventForm':
      page = (
        <AuthRequired>
          <CommunityEventFormPage />
        </AuthRequired>
      )
      break
    case 'communityFinspoForm':
      page = (
        <AuthRequired>
          <CommunityFinspoFormPage />
        </AuthRequired>
      )
      break
    case 'communityFinspoArchived':
      page = (
        <AuthRequired>
          <CommunityFinspoArchivedPage />
        </AuthRequired>
      )
      break
    case 'communityFinspoDetail':
      page = <CommunityFinspoDetailPage key={pathname} />
      break
    case 'saved':
      page = (
        <AuthRequired>
          <SavedPage />
        </AuthRequired>
      )
      break
    case 'profileSettings':
      page = (
        <AuthRequired>
          <ProfileSettingsPage />
        </AuthRequired>
      )
      break
    case 'settings':
      page = (
        <AuthRequired>
          <SettingsPage />
        </AuthRequired>
      )
      break
    case 'profile':
      page = <ProfilePage />
      break
    case 'inbox':
      page = (
        <AuthRequired verifiedOnly={new URLSearchParams(search).get('view') === 'system' ? undefined : 'messaging'}>
          <InboxPage />
        </AuthRequired>
      )
      break
    case 'cart':
      page = <CartPage />
      break
    case 'checkout':
      page = (
        <AuthRequired verifiedOnly="checkout">
          <CheckoutPage />
        </AuthRequired>
      )
      break
    case 'orderConfirmed':
      page = (
        <AuthRequired>
          <OrderConfirmedPage />
        </AuthRequired>
      )
      break
    case 'orderDetail':
      page = (
        <AuthRequired>
          <OrderDetailPage />
        </AuthRequired>
      )
      break
    case 'orderReport':
      page = (
        <AuthRequired>
          <OrderReportPage />
        </AuthRequired>
      )
      break
    case 'orderHistory':
    case 'orderManagement':
      page = (
        <AuthRequired>
          <OrderManagementPage />
        </AuthRequired>
      )
      break
    case 'promotionReturn':
      page = (
        <AuthRequired>
          <PromotionReturnPage />
        </AuthRequired>
      )
      break
    case 'listingPromotions':
      page = (
        <AuthRequired>
          <ListingPromotionPage />
        </AuthRequired>
      )
      break
    case 'kyc':
      page = (
        <AuthRequired>
          <KycPage />
        </AuthRequired>
      )
      break
    case 'openShop':
      page = (
        <AuthRequired verifiedOnly="shop">
          <OpenShopPage />
        </AuthRequired>
      )
      break
    case 'wallet':
      page = (
        <AuthRequired>
          <WalletPage />
        </AuthRequired>
      )
      break
    case 'manageShop':
      page = (
        <AuthRequired>
          <SellerOverviewPage />
        </AuthRequired>
      )
      break
    case 'sellerListings':
      page = (
        <AuthRequired>
          <SellerListingsPage />
        </AuthRequired>
      )
      break
    case 'sellerSold':
      page = (
        <AuthRequired>
          <SellerSoldListingsPage />
        </AuthRequired>
      )
      break
    case 'shopDrafts':
      page = (
        <AuthRequired>
          <ShopDraftListingsPage />
        </AuthRequired>
      )
      break
    case 'shopSettings':
      page = (
        <AuthRequired>
          <ShopSettingsPage />
        </AuthRequired>
      )
      break
    case 'home':
      page = <HomePage />
      break
    case 'notFound':
      page = <NotFoundPage />
      break
  }

  return (
    <>
      <RouteErrorBoundary resetKey={`${pathname}${search}`}>
        {page}
      </RouteErrorBoundary>
      <ImagePreviewModal />
    </>
  )
}

export default App
