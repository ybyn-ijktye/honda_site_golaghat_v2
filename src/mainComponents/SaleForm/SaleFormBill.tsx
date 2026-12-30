import {
  accessoryLines,
  formatRupees,
  saleBill,
  type SaleFormData,
} from "@/types/saleForm.types";

const BillLine = ({
  k,
  v,
  strong,
  className,
}: {
  k: string;
  v: string;
  strong?: boolean;
  className?: string;
}) => (
  <div
    className={`flex items-baseline justify-between gap-4 py-1 ${strong ? "font-semibold" : ""} ${className ?? ""}`}
  >
    <span className={strong ? "" : "opacity-75"}>{k}</span>
    <span className='tabular-nums'>{v}</span>
  </div>
);

/** Bill-wise breakdown of the total; on a finance sale, the customer's down
 *  payment and what is left for the bank to pay. Shared by the wizard's review
 *  step and the form's detail page; the printed form renders the same saleBill(). */
const SaleBill = ({
  form,
  approvedDownPayment,
}: {
  form: SaleFormData;
  /** Finance's figure once approved; it replaces what Sales entered. */
  approvedDownPayment?: number;
}) => {
  const {
    exShowroom,
    insurance,
    insuranceTerm: term,
    registration,
    hsrp,
    plans,
    accessories,
    adjustment,
    total,
    withoutAccessories,
    isFinance,
    isCash,
    cashPaid,
    cashBalance,
    downPayment,
    byBank,
  } = saleBill(form, approvedDownPayment);

  return (
    <>
      <div className='rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-emerald-950'>
        <p className='mb-1 text-xs font-semibold uppercase tracking-wide text-emerald-700'>
          Bill
        </p>
        <BillLine k='Ex-showroom price' v={formatRupees(exShowroom)} />
        <BillLine
          k={term ? `Insurance (${term})` : "Insurance"}
          v={formatRupees(insurance)}
        />
        <BillLine k='Registration' v={formatRupees(registration)} />
        <BillLine k='HSRP (number plate)' v={formatRupees(hsrp)} />
        {plans.map((p) => (
          <BillLine
            key={p.key}
            k={`${p.name} · ${p.years} yr`}
            v={formatRupees(p.price || 0)}
          />
        ))}
        {accessories > 0 && (
          <BillLine k='Accessories' v={formatRupees(accessories)} />
        )}
        {adjustment !== 0 && (
          <BillLine
            k='Adjustment (edited total)'
            v={`${adjustment < 0 ? "−" : "+"}${formatRupees(Math.abs(adjustment))}`}
          />
        )}
        <BillLine
          k='Total price'
          v={formatRupees(total)}
          strong
          className='mt-1 border-t border-emerald-200 pt-2'
        />
        {isCash && (
          <>
            <BillLine
              k='Less: Paid by customer (cash)'
              v={
                cashPaid != null ? `−${formatRupees(cashPaid)}` : "Not entered"
              }
            />
            <BillLine
              k={cashBalance === 0 ? "Balance (paid in full)" : "Balance due"}
              v={formatRupees(cashBalance)}
              strong
              className={`mt-1 border-t border-emerald-200 pt-2 ${cashBalance !== 0 ? "text-amber-700" : ""}`}
            />
          </>
        )}
        {isFinance && (
          <>
            <BillLine
              k={
                approvedDownPayment != null
                  ? "Less: Down payment (approved)"
                  : "Less: Down payment (by customer)"
              }
              v={`−${formatRupees(downPayment)}`}
            />
            <BillLine
              k={
                form.finance.financer_name
                  ? `To be paid by bank (${form.finance.financer_name})`
                  : "To be paid by bank"
              }
              v={formatRupees(byBank)}
              strong
              className={`mt-1 border-t border-emerald-200 pt-2 ${byBank < 0 ? "text-red-600" : ""}`}
            />
            {byBank < 0 && (
              <p className='text-xs text-red-600'>
                The down payment is more than the total price.
              </p>
            )}
          </>
        )}
      </div>
      {accessories > 0 && (
        <div className='rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-sky-900'>
          <p className='mb-1 text-xs font-semibold uppercase tracking-wide text-sky-700'>
            Without accessories
          </p>
          <BillLine k='Total price' v={formatRupees(total)} />
          <BillLine k='Less: Accessories' v={`−${formatRupees(accessories)}`} />
          {accessoryLines(form)
            .filter((a) => Number(a.price) > 0)
            .map((a, i) => (
              <BillLine
                key={i}
                k={a.name}
                v={formatRupees(Number(a.price))}
                className='pl-4 text-xs'
              />
            ))}
          <BillLine
            k='Total without accessories'
            v={formatRupees(withoutAccessories)}
            strong
            className='mt-1 border-t border-sky-200 pt-2'
          />
        </div>
      )}
    </>
  );
};

export default SaleBill;
