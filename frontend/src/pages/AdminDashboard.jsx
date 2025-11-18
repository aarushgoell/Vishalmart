import { useMemo, useState } from "react";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import DashboardLayout from "../components/DashboardLayout.jsx";
import PasswordForm from "../components/PasswordForm.jsx";
import { adminApi } from "../api";

const defaultUserFilters = {
  name: "",
  email: "",
  address: "",
  role: "",
  sortBy: "name",
  sortOrder: "asc",
};

const defaultStoreFilters = {
  name: "",
  email: "",
  address: "",
  sortBy: "name",
  sortOrder: "asc",
};

export default function AdminDashboard() {
  const queryClient = useQueryClient();
  const [userFilters, setUserFilters] = useState(defaultUserFilters);
  const [storeFilters, setStoreFilters] = useState(defaultStoreFilters);

  const [userForm, setUserForm] = useState({
    name: "",
    email: "",
    address: "",
    password: "",
    role: "USER",
  });

  const [storeForm, setStoreForm] = useState({
    name: "",
    email: "",
    address: "",
    ownerId: "",
  });

  const dashboardQuery = useQuery({
    queryKey: ["admin-dashboard"],
    queryFn: () => adminApi.dashboard().then((res) => res.data),
  });

  const usersQuery = useQuery({
    queryKey: ["admin-users", userFilters],
    queryFn: () => adminApi.listUsers(userFilters).then((res) => res.data),
  });

  const storesQuery = useQuery({
    queryKey: ["admin-stores", storeFilters],
    queryFn: () => adminApi.listStores(storeFilters).then((res) => res.data),
  });

  const storeOwnersQuery = useQuery({
    queryKey: ["admin-store-owners"],
    queryFn: () =>
      adminApi
        .listUsers({ role: "STORE_OWNER", pageSize: 100 })
        .then((res) => res.data?.data || []),
  });

  const createUserMutation = useMutation({
    mutationFn: (payload) => adminApi.createUser(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      setUserForm({
        name: "",
        email: "",
        address: "",
        password: "",
        role: "USER",
      });
    },
  });

  const createStoreMutation = useMutation({
    mutationFn: (payload) => adminApi.createStore(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-stores"] });
      queryClient.invalidateQueries({ queryKey: ["admin-store-owners"] });
      setStoreForm({
        name: "",
        email: "",
        address: "",
        ownerId: "",
      });
    },
  });

  const handleUserFilterChange = (evt) => {
    const { name, value } = evt.target;
    setUserFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleStoreFilterChange = (evt) => {
    const { name, value } = evt.target;
    setStoreFilters((prev) => ({ ...prev, [name]: value }));
  };

  const userSortLabel = useMemo(
    () =>
      userFilters.sortBy === "name"
        ? "Name"
        : userFilters.sortBy === "email"
        ? "Email"
        : userFilters.sortBy === "role"
        ? "Role"
        : "Created",
    [userFilters.sortBy]
  );

  const storeSortLabel = useMemo(
    () =>
      storeFilters.sortBy === "averageRating"
        ? "Rating"
        : storeFilters.sortBy === "email"
        ? "Email"
        : "Name",
    [storeFilters.sortBy]
  );

  return (
    <DashboardLayout
      title="System Administrator"
      description="Create users and stores, review platform health, and audit submissions."
      sidebar={<PasswordForm />}
    >
      <section className="grid grid--stats">
        <StatCard
          label="Total Users"
          value={dashboardQuery.data?.totalUsers ?? "-"}
          isLoading={dashboardQuery.isLoading}
        />
        <StatCard
          label="Total Stores"
          value={dashboardQuery.data?.totalStores ?? "-"}
          isLoading={dashboardQuery.isLoading}
        />
        <StatCard
          label="Total Ratings"
          value={dashboardQuery.data?.totalRatings ?? "-"}
          isLoading={dashboardQuery.isLoading}
        />
      </section>

      <section className="grid grid--forms">
        <div className="card">
          <h2>Create user</h2>
          <form
            className="form"
            onSubmit={(evt) => {
              evt.preventDefault();
              createUserMutation.mutate(userForm);
            }}
          >
            <label>
              Full Name
              <input
                name="name"
                minLength={20}
                maxLength={60}
                value={userForm.name}
                onChange={(evt) =>
                  setUserForm((prev) => ({ ...prev, name: evt.target.value }))
                }
                required
              />
            </label>
            <label>
              Email
              <input
                type="email"
                name="email"
                value={userForm.email}
                onChange={(evt) =>
                  setUserForm((prev) => ({ ...prev, email: evt.target.value }))
                }
                required
              />
            </label>
            <label>
              Address
              <textarea
                name="address"
                maxLength={400}
                value={userForm.address}
                onChange={(evt) =>
                  setUserForm((prev) => ({
                    ...prev,
                    address: evt.target.value,
                  }))
                }
                required
              />
            </label>
            <label>
              Password
              <input
                type="password"
                name="password"
                minLength={8}
                maxLength={16}
                value={userForm.password}
                onChange={(evt) =>
                  setUserForm((prev) => ({
                    ...prev,
                    password: evt.target.value,
                  }))
                }
                required
              />
            </label>
            <label>
              Role
              <select
                name="role"
                value={userForm.role}
                onChange={(evt) =>
                  setUserForm((prev) => ({ ...prev, role: evt.target.value }))
                }
              >
                <option value="USER">Normal User</option>
                <option value="STORE_OWNER">Store Owner</option>
                <option value="ADMIN">Administrator</option>
              </select>
            </label>
            <button className="btn" type="submit" disabled={createUserMutation.isPending}>
              {createUserMutation.isPending ? "Creating..." : "Create user"}
            </button>
            {createUserMutation.error && (
              <p className="text-error">
                {createUserMutation.error.response?.data?.message ??
                  "Unable to create user"}
              </p>
            )}
            {createUserMutation.isSuccess && (
              <p className="text-success">User created successfully</p>
            )}
          </form>
        </div>

        <div className="card">
          <h2>Create store</h2>
          <form
            className="form"
            onSubmit={(evt) => {
              evt.preventDefault();
              createStoreMutation.mutate(storeForm);
            }}
          >
            <label>
              Store Name
              <input
                name="name"
                minLength={20}
                maxLength={60}
                value={storeForm.name}
                onChange={(evt) =>
                  setStoreForm((prev) => ({ ...prev, name: evt.target.value }))
                }
                required
              />
            </label>
            <label>
              Contact Email
              <input
                type="email"
                name="email"
                value={storeForm.email}
                onChange={(evt) =>
                  setStoreForm((prev) => ({
                    ...prev,
                    email: evt.target.value,
                  }))
                }
                required
              />
            </label>
            <label>
              Address
              <textarea
                name="address"
                maxLength={400}
                value={storeForm.address}
                onChange={(evt) =>
                  setStoreForm((prev) => ({
                    ...prev,
                    address: evt.target.value,
                  }))
                }
                required
              />
            </label>
            <label>
              Store Owner
              <select
                name="ownerId"
                value={storeForm.ownerId}
                onChange={(evt) =>
                  setStoreForm((prev) => ({
                    ...prev,
                    ownerId: evt.target.value,
                  }))
                }
                required
              >
                <option value="">Select owner</option>
                {storeOwnersQuery.data?.map((owner) => (
                  <option key={owner.id} value={owner.id}>
                    {owner.name}
                  </option>
                ))}
              </select>
            </label>
            <button className="btn" type="submit" disabled={createStoreMutation.isPending}>
              {createStoreMutation.isPending ? "Creating..." : "Create store"}
            </button>
            {createStoreMutation.error && (
              <p className="text-error">
                {createStoreMutation.error.response?.data?.message ??
                  "Unable to create store"}
              </p>
            )}
            {createStoreMutation.isSuccess && (
              <p className="text-success">Store created successfully</p>
            )}
          </form>
        </div>
      </section>

      <section className="card table-card">
        <header className="table-card__header">
          <div>
            <h2>Users</h2>
            <p className="text-muted">
              Filter by name, email, address, or role. Sorting by {userSortLabel} (
              {userFilters.sortOrder}).
            </p>
          </div>
          <div className="table-card__actions">
            <select
              name="sortBy"
              value={userFilters.sortBy}
              onChange={handleUserFilterChange}
            >
              <option value="name">Name</option>
              <option value="email">Email</option>
              <option value="address">Address</option>
              <option value="role">Role</option>
            </select>
            <button
              className="btn btn--ghost"
              onClick={() =>
                setUserFilters((prev) => ({
                  ...prev,
                  sortOrder: prev.sortOrder === "asc" ? "desc" : "asc",
                }))
              }
            >
              Toggle order
            </button>
          </div>
        </header>
        <div className="filters">
          <input
            placeholder="Search name"
            name="name"
            value={userFilters.name}
            onChange={handleUserFilterChange}
          />
          <input
            placeholder="Search email"
            name="email"
            value={userFilters.email}
            onChange={handleUserFilterChange}
          />
          <input
            placeholder="Search address"
            name="address"
            value={userFilters.address}
            onChange={handleUserFilterChange}
          />
          <select
            name="role"
            value={userFilters.role}
            onChange={handleUserFilterChange}
          >
            <option value="">All roles</option>
            <option value="USER">Normal Users</option>
            <option value="ADMIN">Admins</option>
            <option value="STORE_OWNER">Store Owners</option>
          </select>
        </div>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Address</th>
                <th>Role</th>
              </tr>
            </thead>
            <tbody>
              {usersQuery.isLoading && (
                <tr>
                  <td colSpan={4}>Loading users...</td>
                </tr>
              )}
              {!usersQuery.isLoading &&
                usersQuery.data?.data?.map((user) => (
                  <tr key={user.id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>{user.address}</td>
                    <td>{user.role}</td>
                  </tr>
                ))}
              {!usersQuery.isLoading && !usersQuery.data?.data?.length && (
                <tr>
                  <td colSpan={4}>No users found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card table-card">
        <header className="table-card__header">
          <div>
            <h2>Stores</h2>
            <p className="text-muted">
              Filter by name, email, or address. Sorting by {storeSortLabel} (
              {storeFilters.sortOrder}).
            </p>
          </div>
          <div className="table-card__actions">
            <select
              name="sortBy"
              value={storeFilters.sortBy}
              onChange={handleStoreFilterChange}
            >
              <option value="name">Name</option>
              <option value="email">Email</option>
              <option value="address">Address</option>
              <option value="averageRating">Rating</option>
            </select>
            <button
              className="btn btn--ghost"
              onClick={() =>
                setStoreFilters((prev) => ({
                  ...prev,
                  sortOrder: prev.sortOrder === "asc" ? "desc" : "asc",
                }))
              }
            >
              Toggle order
            </button>
          </div>
        </header>
        <div className="filters">
          <input
            placeholder="Search name"
            name="name"
            value={storeFilters.name}
            onChange={handleStoreFilterChange}
          />
          <input
            placeholder="Search email"
            name="email"
            value={storeFilters.email}
            onChange={handleStoreFilterChange}
          />
          <input
            placeholder="Search address"
            name="address"
            value={storeFilters.address}
            onChange={handleStoreFilterChange}
          />
        </div>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Store</th>
                <th>Email</th>
                <th>Address</th>
                <th>Owner</th>
                <th>Rating</th>
              </tr>
            </thead>
            <tbody>
              {storesQuery.isLoading && (
                <tr>
                  <td colSpan={5}>Loading stores...</td>
                </tr>
              )}
              {!storesQuery.isLoading &&
                storesQuery.data?.data?.map((store) => (
                  <tr key={store.id}>
                    <td>{store.name}</td>
                    <td>{store.email}</td>
                    <td>{store.address}</td>
                    <td>{store.owner?.name ?? "—"}</td>
                    <td>
                      {store.averageRating ?? "—"}{" "}
                      <span className="text-muted">
                        ({store.ratingsCount} ratings)
                      </span>
                    </td>
                  </tr>
                ))}
              {!storesQuery.isLoading && !storesQuery.data?.data?.length && (
                <tr>
                  <td colSpan={5}>No stores found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </DashboardLayout>
  );
}

function StatCard({ label, value, isLoading }) {
  return (
    <div className="card">
      <p className="text-muted">{label}</p>
      <p className="stat-value">{isLoading ? "…" : value}</p>
    </div>
  );
}

