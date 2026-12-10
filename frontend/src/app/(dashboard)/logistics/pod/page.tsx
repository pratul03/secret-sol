import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function ProofOfDeliveryPage() {
  return (
    <HorizonModuleView
      title="Proof of delivery"
      description="Digital delivery signatures, photo proofs, and recipient acknowledgements."
      moduleLabel="Logistics"
      moduleHref="/logistics/shipments"
      readOnly
      statuses={['VERIFIED', 'PENDING']}
      columnsLabels={['POD #', 'Shipment / Challan', 'Recipient', 'Timestamp']}
      initialRows={[
        { id: '1', code: 'POD-701', title: 'DN-2026-018 · Tata Enterprise', owner: 'Signed · Gate 3', meta: 'Dec 26, 2026 · 4:12 PM', status: 'VERIFIED' },
        { id: '2', code: 'POD-702', title: 'DN-2026-019 · HCL Technologies', owner: 'Awaiting signature', meta: 'In transit', status: 'PENDING' },
      ]}
    />
  );
}
