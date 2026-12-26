import { apiClient, USE_MOCK_DB } from './client';
import { PickupRequest, PickupRequestStatus } from '../types';

export const getPickupRequestsWP = async (): Promise<PickupRequest[]> => {
  if (USE_MOCK_DB) {
    throw new Error('Using mock DB');
  }
  const response = await apiClient('/wp/v2/scrap_request?_embed');

  return response.map((post: any) => ({
    id: post.id.toString(),
    customer_id: post.meta?.customer_id || '',
    vendor_id: post.meta?.vendor_id,
    category_id: post.meta?.category || 'cat-1',
    description: post.meta?.description || post.title?.rendered || '',
    address: post.meta?.address || '',
    city: post.meta?.city || '',
    state: post.meta?.state || '',
    pincode: post.meta?.pincode || '',
    image_urls: post.meta?.photos || [],
    status: (post.meta?.status || 'pending') as PickupRequestStatus,
    notes: post.meta?.notes,
    created_at: post.date,
    updated_at: post.modified || post.date,
  }));
};

export const createPickupRequestWP = async (requestData: Partial<PickupRequest>) => {
  if (USE_MOCK_DB) {
    throw new Error('Using mock DB');
  }
  return apiClient('/wp/v2/scrap_request', {
    method: 'POST',
    body: JSON.stringify({
      title: `Scrap Request - ${requestData.category_id || 'general'}`,
      status: 'publish',
      meta: {
        customer_id: requestData.customer_id,
        category: requestData.category_id,
        description: requestData.description,
        status: requestData.status,
        address: requestData.address,
        city: requestData.city,
        state: requestData.state,
        pincode: requestData.pincode,
        photos: requestData.image_urls,
      }
    }),
  });
};

export const updatePickupRequestStatusWP = async (id: string, status: PickupRequestStatus, vendorId?: string) => {
  if (USE_MOCK_DB) {
    throw new Error('Using mock DB');
  }
  return apiClient(`/wp/v2/scrap_request/${id}`, {
    method: 'POST',
    body: JSON.stringify({
      meta: {
        status,
        ...(vendorId ? { vendor_id: vendorId } : {})
      }
    }),
  });
};
