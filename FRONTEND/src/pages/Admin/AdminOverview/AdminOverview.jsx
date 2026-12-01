import StatCard from "../components/StatCard";

function AdminOverview({
  products = [],
  totalStock = 0,
  lowStockProducts = [],
  inventoryValue = 0,
  money,
  getCategoryName,
  changePage,
  openAddForm,
}) {
  const recentProducts = [...products].slice(-5).reverse();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold">Welcome to Glow Cart!</h2>
          <p className="text-gray-500">
            Here's what's happening with your store today.
          </p>
        </div>

        <button
  onClick={() => {
    changePage("Products");
    openAddForm();
  }}
  className="bg-pink-600 text-white px-5 py-2 rounded-lg"
>
  + Add Product
</button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Products"
          value={products.length}
        />
        <StatCard
          title="Total Stock"
          value={totalStock}
        />
        <StatCard
          title="Low Stock"
          value={lowStockProducts.length}
        />
        <StatCard
          title="Inventory Value"
          value={money(inventoryValue)}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow p-5">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-lg">Recent Products</h3>
            <button
              onClick={() => changePage("Products")}
              className="text-pink-600 text-sm"
            >
              View All
            </button>
          </div>

          {recentProducts.length ? (
            <div className="space-y-3">
              {recentProducts.map((product) => (
                <div
                  key={product._id}
                  className="flex justify-between items-center gap-3 border-b pb-3"
                >
                  <div>
                    <p className="font-medium">{product.name}</p>
                    <p className="text-sm text-gray-500">
                      {getCategoryName(product.category)}
                    </p>
                  </div>
                  <p className="font-semibold">
                    {money(product.price)}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No products available.</p>
          )}
        </div>

        <div className="bg-white rounded-xl shadow p-5">
          <h3 className="font-semibold text-lg mb-4">
            Inventory Alerts
          </h3>

          {lowStockProducts.length ? (
            <div className="space-y-3">
              {lowStockProducts.map((product) => (
                <div
                  key={product._id}
                  className="flex justify-between items-center border-b pb-3"
                >
                  <p className="font-medium">{product.name}</p>
                  <span className="text-red-500 text-sm font-semibold">
                    {product.stock} left
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-green-600">
              All products have sufficient stock.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminOverview;