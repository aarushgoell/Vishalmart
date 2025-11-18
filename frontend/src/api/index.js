import client from "./client";

export const authApi = {
  signup: (payload) => client.post("/auth/signup", payload),
  login: (payload) => client.post("/auth/login", payload),
  updatePassword: (payload) => client.patch("/auth/password", payload),
};

export const adminApi = {
  dashboard: () => client.get("/admin/dashboard"),
  createUser: (payload) => client.post("/admin/create-user", payload),
  createStore: (payload) => client.post("/admin/create-store", payload),
  listUsers: (params) => client.get("/admin/users", { params }),
  listStores: (params) => client.get("/admin/stores", { params }),
};

export const storeApi = {
  list: (params) => client.get("/store", { params }),
  ownerRatings: () => client.get("/store/my-ratings"),
};

export const ratingApi = {
  submit: (payload) => client.post("/rating/submit", payload),
};

