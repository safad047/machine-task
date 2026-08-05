import { Suspense } from "react";

import { CustomersView } from "@/components/customers/customers-view";

export default function CustomersPage() {
  return (
    // useCustomerFilters reads the URL, which requires a Suspense boundary
    // for the page to prerender.
    <Suspense>
      <CustomersView />
    </Suspense>
  );
}
