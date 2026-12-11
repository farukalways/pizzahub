export type Category = {
  _id: string;
  name: string;
  slug: string;
  imageUrl?: string;
};

export type MenuItem = {
  _id: string;
  name: string;
  slug: string;
  imageUrl: string;
  categoryName: string;
  basePrice: number;
  vendorName: string;
  totalSold: number;
  rating?: { average: number; totalReviews: number };
  // joined from the vendors collection by the API
  vendor?: {
    logoUrl?: string;
    address?: { area?: string; city?: string };
    subscription?: { plan?: string };
  };
};

export type Review = {
  _id: string;
  customerName: string;
  customerAvatar?: string;
  rating: number;
  comment: string;
  vendorReply?: string;
};
