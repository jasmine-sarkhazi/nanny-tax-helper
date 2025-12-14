interface StateResources {
  newHireReportingUrl: string;
  sutaRegistrationUrl: string;
  stateName: string;
}

const stateResourcesMap: Record<string, StateResources> = {
  AL: { stateName: 'Alabama', newHireReportingUrl: 'https://newhire.alabama.gov/', sutaRegistrationUrl: 'https://labor.alabama.gov/uc/employerinfo.aspx' },
  AK: { stateName: 'Alaska', newHireReportingUrl: 'https://myalaska.state.ak.us/', sutaRegistrationUrl: 'https://jobs.state.ak.us/employer/' },
  AZ: { stateName: 'Arizona', newHireReportingUrl: 'https://www.az-newhire.com/', sutaRegistrationUrl: 'https://des.az.gov/services/employment/unemployment-employer' },
  AR: { stateName: 'Arkansas', newHireReportingUrl: 'https://newhire.arkansas.gov/', sutaRegistrationUrl: 'https://www.dws.arkansas.gov/employers/unemployment-insurance/' },
  CA: { stateName: 'California', newHireReportingUrl: 'https://edd.ca.gov/en/payroll_taxes/new_hire_reporting/', sutaRegistrationUrl: 'https://edd.ca.gov/en/payroll_taxes/' },
  CO: { stateName: 'Colorado', newHireReportingUrl: 'https://newhire.state.co.us/', sutaRegistrationUrl: 'https://cdle.colorado.gov/employers' },
  CT: { stateName: 'Connecticut', newHireReportingUrl: 'https://www.ctnewhires.com/', sutaRegistrationUrl: 'https://www.ctdol.state.ct.us/uitax/uitax.htm' },
  DE: { stateName: 'Delaware', newHireReportingUrl: 'https://dhss.delaware.gov/dcse/empdir.html', sutaRegistrationUrl: 'https://ui.delawareworks.com/' },
  FL: { stateName: 'Florida', newHireReportingUrl: 'https://floridarevenue.com/newhiredirectory/', sutaRegistrationUrl: 'https://floridarevenue.com/taxes/taxesfees/Pages/rt.aspx' },
  GA: { stateName: 'Georgia', newHireReportingUrl: 'https://ga-newhire.com/', sutaRegistrationUrl: 'https://dol.georgia.gov/employers' },
  HI: { stateName: 'Hawaii', newHireReportingUrl: 'https://ag.hawaii.gov/csea/', sutaRegistrationUrl: 'https://labor.hawaii.gov/ui/' },
  ID: { stateName: 'Idaho', newHireReportingUrl: 'https://www.labor.idaho.gov/newhire/', sutaRegistrationUrl: 'https://www.labor.idaho.gov/businesses/unemployment-taxes/' },
  IL: { stateName: 'Illinois', newHireReportingUrl: 'https://newhire.hfs.illinois.gov/', sutaRegistrationUrl: 'https://ides.illinois.gov/employers.html' },
  IN: { stateName: 'Indiana', newHireReportingUrl: 'https://www.hoosiernewhire.com/', sutaRegistrationUrl: 'https://www.in.gov/dwd/business-and-employer-services/' },
  IA: { stateName: 'Iowa', newHireReportingUrl: 'https://secureapp.dhs.state.ia.us/epay/default.aspx', sutaRegistrationUrl: 'https://www.iowaworkforcedevelopment.gov/employer-information' },
  KS: { stateName: 'Kansas', newHireReportingUrl: 'https://www.ksnewhire.com/', sutaRegistrationUrl: 'https://www.getkansasbenefits.gov/employers.aspx' },
  KY: { stateName: 'Kentucky', newHireReportingUrl: 'https://newhire.ky.gov/', sutaRegistrationUrl: 'https://kcc.ky.gov/employer/Pages/default.aspx' },
  LA: { stateName: 'Louisiana', newHireReportingUrl: 'https://newhire.la.gov/', sutaRegistrationUrl: 'https://www.laworks.net/Employers.asp' },
  ME: { stateName: 'Maine', newHireReportingUrl: 'https://portal.maine.gov/cgi-bin/newHireWeb', sutaRegistrationUrl: 'https://www.maine.gov/labor/unemployment/' },
  MD: { stateName: 'Maryland', newHireReportingUrl: 'https://www.mdnewhire.com/', sutaRegistrationUrl: 'https://www.dllr.state.md.us/employment/unemployment.shtml' },
  MA: { stateName: 'Massachusetts', newHireReportingUrl: 'https://www.mass.gov/orgs/department-of-revenue', sutaRegistrationUrl: 'https://www.mass.gov/unemployment-insurance-ui-for-employers' },
  MI: { stateName: 'Michigan', newHireReportingUrl: 'https://mi-newhire.com/', sutaRegistrationUrl: 'https://www.michigan.gov/leo/bureaus-agencies/uia/employer' },
  MN: { stateName: 'Minnesota', newHireReportingUrl: 'https://www.revenue.state.mn.us/', sutaRegistrationUrl: 'https://uimn.org/employers/' },
  MS: { stateName: 'Mississippi', newHireReportingUrl: 'https://www.mdhs.ms.gov/child-support/', sutaRegistrationUrl: 'https://mdes.ms.gov/employers/' },
  MO: { stateName: 'Missouri', newHireReportingUrl: 'https://www.mo-newhire.com/', sutaRegistrationUrl: 'https://labor.mo.gov/des/employers' },
  MT: { stateName: 'Montana', newHireReportingUrl: 'https://uiclaims.mt.gov/EmpNewhire/', sutaRegistrationUrl: 'https://uid.dli.mt.gov/' },
  NE: { stateName: 'Nebraska', newHireReportingUrl: 'https://newhire.ne.gov/', sutaRegistrationUrl: 'https://neworks.nebraska.gov/vosnet/Default.aspx' },
  NV: { stateName: 'Nevada', newHireReportingUrl: 'https://ui.nv.gov/ESSHTML/newhire_page.htm', sutaRegistrationUrl: 'https://ui.nv.gov/ess.html' },
  NH: { stateName: 'New Hampshire', newHireReportingUrl: 'https://www.nhes.nh.gov/', sutaRegistrationUrl: 'https://www.nhes.nh.gov/employers/index.htm' },
  NJ: { stateName: 'New Jersey', newHireReportingUrl: 'https://www.nj.gov/labor/ea/employer-services/register-update/index.shtml', sutaRegistrationUrl: 'https://www.nj.gov/labor/ea/employer-services/register-update/index.shtml' },
  NM: { stateName: 'New Mexico', newHireReportingUrl: 'https://www.newhire-usa.com/NM/', sutaRegistrationUrl: 'https://www.dws.state.nm.us/en-us/Employers' },
  NY: { stateName: 'New York', newHireReportingUrl: 'https://www.tax.ny.gov/wt/wthp.htm', sutaRegistrationUrl: 'https://dol.ny.gov/unemployment-insurance-employers' },
  NC: { stateName: 'North Carolina', newHireReportingUrl: 'https://www.ncnewhires.com/', sutaRegistrationUrl: 'https://des.nc.gov/employers' },
  ND: { stateName: 'North Dakota', newHireReportingUrl: 'https://www.child-support.nd.gov/business/new-hire-reporting', sutaRegistrationUrl: 'https://www.jobsnd.com/employer-services' },
  OH: { stateName: 'Ohio', newHireReportingUrl: 'https://newhirereporting.com/oh-newhire/', sutaRegistrationUrl: 'https://jfs.ohio.gov/employer-resources' },
  OK: { stateName: 'Oklahoma', newHireReportingUrl: 'https://ok-newhire.com/', sutaRegistrationUrl: 'https://oklahoma.gov/oesc/employers.html' },
  OR: { stateName: 'Oregon', newHireReportingUrl: 'https://www.oregon.gov/employ/businesses/pages/new-hire-reporting.aspx', sutaRegistrationUrl: 'https://www.oregon.gov/employ/businesses/' },
  PA: { stateName: 'Pennsylvania', newHireReportingUrl: 'https://www.panewhires.com/', sutaRegistrationUrl: 'https://www.uc.pa.gov/employers-uc-services-uc-tax/Pages/default.aspx' },
  RI: { stateName: 'Rhode Island', newHireReportingUrl: 'https://newhire.state.ri.us/', sutaRegistrationUrl: 'https://dlt.ri.gov/employers' },
  SC: { stateName: 'South Carolina', newHireReportingUrl: 'https://www.scnewhire.com/', sutaRegistrationUrl: 'https://dew.sc.gov/employers' },
  SD: { stateName: 'South Dakota', newHireReportingUrl: 'https://newhire.sd.gov/', sutaRegistrationUrl: 'https://dlr.sd.gov/unemployment_insurance/ui_employer.aspx' },
  TN: { stateName: 'Tennessee', newHireReportingUrl: 'https://www.tn.gov/workforce/employers/new-hire-reporting.html', sutaRegistrationUrl: 'https://www.tn.gov/workforce/employers.html' },
  TX: { stateName: 'Texas', newHireReportingUrl: 'https://portal.cs.oag.state.tx.us/wps/portal/EmployerHome', sutaRegistrationUrl: 'https://www.twc.texas.gov/businesses/how-become-liable-employer' },
  UT: { stateName: 'Utah', newHireReportingUrl: 'https://jobs.utah.gov/employer/business/newhire.html', sutaRegistrationUrl: 'https://jobs.utah.gov/employer/business/utahtaxes.html' },
  VT: { stateName: 'Vermont', newHireReportingUrl: 'https://dcf.vermont.gov/ocs/employers', sutaRegistrationUrl: 'https://labor.vermont.gov/unemployment-insurance' },
  VA: { stateName: 'Virginia', newHireReportingUrl: 'https://newhire-reporting.dss.virginia.gov/', sutaRegistrationUrl: 'https://www.vec.virginia.gov/employers' },
  WA: { stateName: 'Washington', newHireReportingUrl: 'https://www.dshs.wa.gov/esa/division-child-support/new-hire-reporting', sutaRegistrationUrl: 'https://esd.wa.gov/employer-taxes' },
  WV: { stateName: 'West Virginia', newHireReportingUrl: 'https://www.wvnewhire.com/', sutaRegistrationUrl: 'https://workforcewv.org/employers/' },
  WI: { stateName: 'Wisconsin', newHireReportingUrl: 'https://www.dwd.wisconsin.gov/uiben/newhire/', sutaRegistrationUrl: 'https://dwd.wisconsin.gov/uitax/' },
  WY: { stateName: 'Wyoming', newHireReportingUrl: 'https://newhire.state.wy.us/', sutaRegistrationUrl: 'https://dws.wyo.gov/workforce-programs/ui-tax/' },
  DC: { stateName: 'District of Columbia', newHireReportingUrl: 'https://www.dcnewhire.com/', sutaRegistrationUrl: 'https://does.dc.gov/service/unemployment-compensation-employer-services' },
};

export function getStateResources(stateCode: string): StateResources | null {
  return stateResourcesMap[stateCode.toUpperCase()] || null;
}

export function getStateName(stateCode: string): string {
  return stateResourcesMap[stateCode.toUpperCase()]?.stateName || stateCode;
}
