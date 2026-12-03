export interface PaginationMetadata {
  currentPage: number;
  numberOfPages: number;
  limit: number;
  nextPage?: number;
  prevPage?: number;
}

export interface PaginatedResponse<T> {
  results: number;
  metadata: PaginationMetadata;
  data: T[];
}

export interface SingleDataResponse<T> {
  data: T;
}

export interface StatusDataResponse<T> {
  status: string;
  message?: string;
  results?: number;
  data: T;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  image: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface SubCategory {
  _id: string;
  name: string;
  slug: string;
  category: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Brand {
  _id: string;
  name: string;
  slug: string;
  image: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ReviewUser {
  _id: string;
  name: string;
  email?: string;
}

export interface Review {
  _id: string;
  review: string;
  rating: number;
  user: ReviewUser | string;
  product: string;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  _id: string;
  id?: string;
  title: string;
  slug?: string;
  description?: string;
  quantity?: number;
  price: number;
  priceAfterDiscount?: number;
  imageCover: string;
  images?: string[];
  sold?: number;
  ratingsAverage: number;
  ratingsQuantity?: number;
  category: Category;
  brand?: Brand | null;
  subcategory?: SubCategory[];
  reviews?: Review[];
  createdAt?: string;
  updatedAt?: string;
}

export interface CartProduct {
  count: number;
  _id: string;
  product: Product;
  price: number;
}

export interface Cart {
  _id: string;
  cartOwner: string;
  products: CartProduct[];
  createdAt: string;
  updatedAt: string;
  __v?: number;
  totalCartPrice: number;
  totalAfterDiscount?: number;
}

export interface CartResponse {
  status: string;
  message?: string;
  numOfCartItems: number;
  cartId: string;
  data: Cart;
}

export interface WishlistResponse {
  status: string;
  count?: number;
  message?: string;
  data: Product[];
}

export interface WishlistMutationResponse {
  status: string;
  message: string;
  data: string[];
}

export interface Address {
  _id: string;
  name: string;
  details: string;
  phone: string;
  city: string;
}

export interface ShippingAddress {
  details: string;
  phone: string;
  city: string;
}

export interface AddressesResponse {
  status: string;
  message?: string;
  results?: number;
  data: Address[];
}

export interface OrderCartItem {
  count: number;
  _id: string;
  product: Product;
  price: number;
}

export interface OrderUserSummary {
  _id: string;
  name: string;
  email: string;
  phone?: string;
}

export interface Order {
  _id: string;
  id?: number;
  taxPrice?: number;
  shippingPrice?: number;
  totalOrderPrice: number;
  paymentMethodType: "cash" | "card";
  isPaid: boolean;
  paidAt?: string;
  isDelivered: boolean;
  deliveredAt?: string;
  shippingAddress?: ShippingAddress;
  user: OrderUserSummary | string;
  cartItems: OrderCartItem[];
  createdAt: string;
  updatedAt: string;
}

export interface CheckoutSessionResponse {
  status: string;
  session: {
    url: string;
    success_url?: string;
    cancel_url?: string;
  };
}

export interface AuthUser {
  name: string;
  email: string;
  role: string;
}

export interface AuthResponse {
  message: string;
  user: AuthUser;
  token: string;
}

export interface UserProfile {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  active?: boolean;
  addresses?: Address[];
  wishlist?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface UpdateProfileResponse {
  status?: string;
  message?: string;
  user?: {
    name?: string;
    email?: string;
    phone?: string;
    role?: string;
  };
  data?: UserProfile;
}

export interface VerifyTokenResponse {
  message?: string;
  decoded?: {
    id?: string;
    _id?: string;
    name?: string;
    role?: string;
    iat?: number;
    exp?: number;
  };
}

export interface ApiErrorItem {
  msg?: string;
  param?: string;
  location?: string;
  value?: string;
}

export interface ApiErrorPayload {
  statusMsg?: string;
  status?: string;
  message?: string;
  errors?:
    | ApiErrorItem
    | ApiErrorItem[]
    | Record<string, ApiErrorItem | string>
    | string;
}

export interface ActionResult<T = undefined> {
  success: boolean;
  message?: string;
  errors?: Record<string, string[]>;
  requiresLogin?: boolean;
  sessionExpired?: boolean;
  data?: T;
}
