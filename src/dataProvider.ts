import { DataProvider } from "react-admin";
import axios, { all } from "axios";

interface AWB {
  awbNumber: string;
  [key: string]: any;
}

interface Record {
  id: number;
  [key: string]: any;
}

const makeRequest = axios.create();

makeRequest.interceptors.request.use((config) => {
  const token = localStorage.getItem("auth-token");
  if (token) {
    config.headers["X-Auth-Token"] = token;
  }
  return config;
});

export const dataProvider: DataProvider = {

  getList: async (resource, params) => {

    // Handle products from local JSON
    if (resource === 'products' || resource === 'clients') {
      const response = await fetch(`/${resource}.json`);
      const data = await response.json();

      const pagination = params.pagination || { page: 1, perPage: 10 };
      const start = (pagination.page - 1) * pagination.perPage;
      const end = pagination.page * pagination.perPage;

      return {
        data: data.slice(start, end),
        total: data.length,
      };
    }

    // Handle API resources
    const { pagination } = params;
    if (!pagination) {
      throw new Error('Pagination is required');
    }

    const { filter = {} } = params;
    let processedFilter = { ...filter };

    if (resource === 'client-awb-list' && filter.createdOn) {
      const date = new Date(filter.createdOn);
      const startDate = new Date(date.setHours(0, 0, 0, 0));
      const endDate = new Date(date.setHours(23, 59, 59, 99));

      delete processedFilter.createdOn;
      processedFilter.startTimestamp = Math.floor(startDate.getTime() / 1000);
      processedFilter.endTimestamp = Math.floor(endDate.getTime() / 1000);
    }

    const query = {
      page: pagination.page.toString(),
      countPerPage: pagination.perPage.toString(),
      ...processedFilter
    };

    const searchParams = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
      searchParams.append(key, String(value));
    }
    const url = `/api/${resource}?${searchParams.toString()}`;

    return makeRequest.get(url).then(({ data }) => ({
      data: resource === 'client-awb-list' ?
        data.data.map((awb: AWB) => ({
          ...awb,
          id: awb.awbNumber
        }))
        : data.data,
      total: data.total,
    }));
  },

  getOne: async (resource, params) => {
    if (resource === 'products' || resource === 'clients') {
      const response = await fetch(`/${resource}.json`);
      const allData = await response.json();

      const data = allData.filter((item: Record) => params.id === item.id)[0];
      return { data };
    }

    return Promise.reject(new Error('getOne not implemented'));
  },

  getMany: async (resource, params) => {
    if (resource === 'products' || resource === 'clients') {
      const response = await fetch(`/${resource}.json`);
      const allData = await response.json();

      const data = allData.filter((item: Record) => params.ids.includes(item.id));
      return { data };
    } else if (resource === 'client/pickup-points') {
      const response = await makeRequest.get(`/api/${resource}`);

      if(response.status === 401 || response.status === 403) {
        return Promise.reject(new Error('Error: ' + response.status));
      }

      const allData = response.data.data;
      const data = allData.filter((item: Record) => params.ids.includes(item.id));
      return { data };
    }

    return Promise.reject(new Error('getMany not implemented'));
  },

  getManyReference: (_resource, _params) => {
    return Promise.reject(new Error('getManyReference not implemented'));
  },

  update: (_resource, _params) => {
    return Promise.reject(new Error('update not implemented'));
  },

  updateMany: (_resource, _params) => {
    return Promise.reject(new Error('updateMany not implemented'));
  },

  create: async (resource, params) => {
    if (resource === 'client-awb-list') {
      const clientId = params.data.clientId;
      const clientResponse = await fetch('/clients.json');
      const allClients = await clientResponse.json();
      const client = allClients.find((c: Record) => c.id === clientId);

      if (!client) {
        throw new Error('Client not found');
      }

      const productId = params.data.productId;
      const productResponse = await fetch('/products.json');
      const allProducts = await productResponse.json();
      const product = allProducts.find((p: Record) => p.id === productId);

      if (!product) {
        throw new Error('Product not found');
      }

      return makeRequest.post('/api/awb', {
        pickupPoint: params.data.pickupPointId,
        packageType: params.data.packageType,
        packageWeight: product.weight,
        service: params.data.service,
        oohLastMile: params.data.oohLastMile,
        awbPayment: 1,
        cashOnDelivery: product.price,
        insuredValue: 0,
        thirdPartyPickup: 0,
        awbRecipient: {
          personType: 0,
          name: client.name,
          phoneNumber: client.phoneNumber,
          countyString: client.county,
          cityString: client.city,
          address: client.address,
          postalCode: client.postalCode,
          email: client.email
        },
        parcels: [
          {
            weight: product.weight
          }
        ],
        observation: product.name
      })
        .then(response => {
          return { data: { ...response.data, id: response.data.awbNumber } };
        })
        .catch(error => {
          throw new Error(error.response?.data?.message || "Error creating AWB");
        });
    }

    return Promise.reject(new Error('create not implemented'));
  },

  delete: (_resource, _params) => {
    return Promise.reject(new Error('delete not implemented'));
  },

  deleteMany: (_resource, _params) => {
    return Promise.reject(new Error('deleteMany not implemented'));
  },
};
