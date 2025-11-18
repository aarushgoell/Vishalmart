import { useEffect, useState } from "react";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import DashboardLayout from "../components/DashboardLayout.jsx";
import PasswordForm from "../components/PasswordForm.jsx";
import { ratingApi, storeApi } from "../api";

const defaultFilters = {
  name: "",
  address: "",
  sortBy: "name",
  sortOrder: "asc",
};

export default function UserDashboard() {
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState(defaultFilters);
  const [ratingDrafts, setRatingDrafts] = useState({});

  const storesQuery = useQuery({
    queryKey: ["user-stores", filters],
    queryFn: () => storeApi.list(filters).then((res) => res.data),
  });

  useEffect(() => {
    if (storesQuery.data?.data) {
      const nextDrafts = {};
      storesQuery.data.data.forEach((store) => {
        nextDrafts[store.id] = store.userRating ?? "";
      });
      setRatingDrafts(nextDrafts);
    }
  }, [storesQuery.data]);

  const ratingMutation = useMutation({
    mutationFn: ({ storeId, rating }) =>
      ratingApi.submit({ storeId, rating: Number(rating) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user-stores"] });
    },
  });

  const handleFilterChange = (evt) => {
    const { name, value } = evt.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleRatingChange = (storeId, value) => {
    setRatingDrafts((prev) => ({ ...prev, [storeId]: value }));
  };

  const handleRatingSubmit = (storeId) => {
    if (!ratingDrafts[storeId]) return;
    ratingMutation.mutate({ storeId, rating: ratingDrafts[storeId] });
  };

  return (
    <DashboardLayout
      title="Store explorer"
      description="Browse registered stores, submit ratings, and update previous feedback."
      sidebar={<PasswordForm />}
    >
      <section className="card">
        <div className="filters">
          <input
            placeholder="Search store name"
            name="name"
            value={filters.name}
            onChange={handleFilterChange}
          />
          <input
            placeholder="Search address"
            name="address"
            value={filters.address}
            onChange={handleFilterChange}
          />
          <select
            name="sortBy"
            value={filters.sortBy}
            onChange={handleFilterChange}
          >
            <option value="name">Name</option>
            <option value="address">Address</option>
            <option value="averageRating">Overall rating</option>
          </select>
          <button
            className="btn btn--ghost"
            onClick={() =>
              setFilters((prev) => ({
                ...prev,
                sortOrder: prev.sortOrder === "asc" ? "desc" : "asc",
              }))
            }
          >
            Order: {filters.sortOrder}
          </button>
        </div>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Address</th>
                <th>Overall rating</th>
                <th>Your rating</th>
                <th>Action</th>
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
                    <td>{store.address}</td>
                    <td>
                      {store.averageRating ?? "—"}{" "}
                      <span className="text-muted">
                        ({store.ratingsCount} ratings)
                      </span>
                    </td>
                    <td>{store.userRating ?? "—"}</td>
                    <td>
                      <div className="rating-form">
                        <select
                          value={ratingDrafts[store.id] ?? ""}
                          onChange={(evt) =>
                            handleRatingChange(store.id, evt.target.value)
                          }
                        >
                          <option value="">Select rating</option>
                          {[1, 2, 3, 4, 5].map((value) => (
                            <option key={value} value={value}>
                              {value}
                            </option>
                          ))}
                        </select>
                        <button
                          className="btn btn--small"
                          disabled={!ratingDrafts[store.id]}
                          onClick={() => handleRatingSubmit(store.id)}
                        >
                          {ratingMutation.isPending ? "Saving..." : "Save"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              {!storesQuery.isLoading && !storesQuery.data?.data?.length && (
                <tr>
                  <td colSpan={5}>No stores match your search</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {ratingMutation.error && (
          <p className="text-error">
            {ratingMutation.error.response?.data?.message ??
              "Unable to submit rating"}
          </p>
        )}
        {ratingMutation.isSuccess && (
          <p className="text-success">Rating saved</p>
        )}
      </section>
    </DashboardLayout>
  );
}

