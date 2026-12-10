/** Sample Moodle responses shaped like UGVLE's (no real data). */
export const course = {
  id: 100,
  fullname: 'Sample Course',
  shortname: 'SCS0000',
  viewurl: 'https://ugvle.ucsc.cmb.ac.lk/course/view.php?id=100',
  courseimage: 'data:image/svg+xml;base64,AAAA',
  progress: 40,
  isfavourite: false,
  hidden: false,
  startdate: 1_700_000_000,
  enddate: 1_800_000_000,
  summary: '<p>ignored</p>',
};

export const event = {
  id: 1,
  name: 'Assignment 1 is due',
  activityname: 'Assignment 1',
  modulename: 'assign',
  instance: 13,
  eventtype: 'due',
  timesort: 1_765_000_000,
  url: 'https://ugvle.ucsc.cmb.ac.lk/mod/assign/view.php?id=13',
  overdue: false,
  action: {
    name: 'Add submission',
    actionable: true,
    url: 'x',
    itemcount: 1,
    showitemcount: false,
  },
  course,
};
