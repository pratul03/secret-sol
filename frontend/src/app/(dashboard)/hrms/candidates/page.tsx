import { HorizonModuleView } from '@/components/custom/HorizonModuleView';

export default function CandidatesPage() {
  return (
    <HorizonModuleView
      title="Candidates"
      description="Applicant pipeline across job requisitions, interview stages, and offer status."
      moduleLabel="HRMS"
      moduleHref="/hrms/employees"
      createLabel="Add candidate"
      statuses={['INTERVIEW', 'SHORTLISTED', 'OFFERED', 'REJECTED']}
      columnsLabels={['Cand #', 'Candidate Name', 'Applied Role', 'Stage / Source']}
      initialRows={[
        { id: '1', code: 'CND-101', title: 'Aditya Rao', owner: 'Senior Backend Engineer', meta: 'Round 2 · Careers Portal', status: 'INTERVIEW' },
        { id: '2', code: 'CND-102', title: 'Neha Deshmukh', owner: 'Product Designer', meta: 'Offer Sent · Referral', status: 'OFFERED' },
      ]}
    />
  );
}
