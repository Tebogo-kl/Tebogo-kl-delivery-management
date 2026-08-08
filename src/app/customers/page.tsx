import { prisma } from "@/lib/prisma";
import { Card } from "@/components/ui";
import { NewCustomerForm } from "@/components/NewCustomerForm";

export const dynamic = "force-dynamic";

export default async function CustomersPage() {
  const customers = await prisma.customer.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { deliveries: true } } },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Customers</h1>

      <Card title="Add customer">
        <NewCustomerForm />
      </Card>

      <Card title="All customers">
        {customers.length === 0 ? (
          <p className="text-sm text-slate-500">No customers yet.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="pb-2">Name</th>
                <th className="pb-2">Email</th>
                <th className="pb-2">Phone</th>
                <th className="pb-2">Address</th>
                <th className="pb-2">Deliveries</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {customers.map((customer) => (
                <tr key={customer.id}>
                  <td className="py-3 font-medium">{customer.name}</td>
                  <td className="py-3 text-slate-600">{customer.email}</td>
                  <td className="py-3 text-slate-600">{customer.phone}</td>
                  <td className="py-3 text-slate-600">{customer.address}</td>
                  <td className="py-3 text-slate-600">
                    {customer._count.deliveries}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}
