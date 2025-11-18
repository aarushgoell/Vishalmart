import { useQuery } from "@tanstack/react-query";
import DashboardLayout from "../components/DashboardLayout.jsx";
import PasswordForm from "../components/PasswordForm.jsx";
import { storeApi } from "../api";

export default function StoreOwnerDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ["store-owner-ratings"],
    queryFn: () => storeApi.ownerRatings().then((res) => res.data),
  });

  return (
    <DashboardLayout
      title="Store owner insights"
      description="Review every submission for your stores and track how customers feel."
      sidebar={<PasswordForm />}
    >
      <section className="grid grid--cards">
        {isLoading && <p>Loading store data...</p>}
        {!isLoading && !data?.stores?.length && (
          <p>No store has been linked to your profile yet.</p>
        )}
        {data?.stores?.map((store) => (
          <article key={store.id} className="card">
            <header className="card__header">
              <div>
                <h2>{store.name}</h2>
                <p className="text-muted">{store.address}</p>
              </div>
              <div>
                <p className="stat-value">{store.averageRating ?? "—"}</p>
                <p className="text-muted">
                  Avg rating ({store.ratingsCount} reviews)
                </p>
              </div>
            </header>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Email</th>
                    <th>Rating</th>
                    <th>Submitted</th>
                  </tr>
                </thead>
                <tbody>
                  {store.ratings.length === 0 && (
                    <tr>
                      <td colSpan={4}>No ratings yet</td>
                    </tr>
                  )}
                  {store.ratings.map((rating) => (
                    <tr key={rating.id}>
                      <td>{rating.user.name}</td>
                      <td>{rating.user.email}</td>
                      <td>{rating.rating}</td>
                      <td>
                        {new Date(rating.submittedAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>
        ))}
      </section>
    </DashboardLayout>
  );
}

