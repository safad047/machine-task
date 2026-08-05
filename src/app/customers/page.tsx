import { Suspense } from "react";

import { AppShell } from "@/components/layout/app-shell";
import { CustomersView } from "@/components/customers/customers-view";

export default function CustomersPage() {
  return (
    <AppShell>
      {/* useCustomerFilters reads the URL, which requires a Suspense boundary
          for the page to prerender. */}
      <Suspense>
        <CustomersView />
      </Suspense>
    </AppShell>
  );
}
