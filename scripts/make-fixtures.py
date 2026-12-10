"""Writes synthetic UGVLE page fixtures that share the real page shell (no personal data).

Run: python3 scripts/make-fixtures.py
"""
from pathlib import Path

ROOT = "https://ugvle.ucsc.cmb.ac.lk"
OUT = Path(__file__).resolve().parent.parent / "fixtures"

NAVBAR = f"""<nav class="navbar fixed-top navbar-dark bg-white navbar-expand" aria-label="Site navigation">
    <a href="{ROOT}/" class="navbar-brand d-none d-md-flex align-items-center m-0 mr-4 p-0 aabtn">UGVLE</a>
    <div class="primary-navigation primary-navigation-geeth">
      <nav class="moremenu navigation observed">
        <ul class="nav more-nav navbar-nav" role="menubar">
          <li class="nav-item" role="none"><a role="menuitem" class="nav-link{{home}}" href="{ROOT}/">Home</a></li>
          <li class="nav-item" role="none"><a role="menuitem" class="nav-link{{dash}}" href="{ROOT}/my/">Dashboard</a></li>
          <li class="nav-item" role="none"><a role="menuitem" class="nav-link{{courses}}" href="{ROOT}/my/courses.php">My courses</a></li>
        </ul>
      </nav>
    </div>
    <div id="usernavigation" class="navbar-nav ml-auto">
      <div class="popover-region collapsed popover-region-notifications" id="nav-notification-popover-container" data-userid="2" data-region="popover-region">
        <div class="popover-region-toggle nav-link icon-no-margin" data-region="popover-region-toggle" role="button" aria-label="Notifications">&#128276;<div class="count-container" data-region="count-container">3</div></div>
      </div>
      <div class="popover-region collapsed" data-region="popover-region-messages">
        <a class="nav-link popover-region-toggle icon-no-margin" href="#" role="button" aria-label="Messages">&#9993;</a>
      </div>
      <div class="usermenu" data-region="usermenu"><a class="dropdown-toggle" href="#" id="user-menu-toggle"><span class="userinitials size-35">IS</span></a></div>
    </div>
  </nav>"""

COURSE_TABS = f"""<div class="secondary-navigation d-print-none">
          <nav class="moremenu navigation">
            <ul class="nav more-nav nav-tabs" role="menubar">
              <li class="nav-item" role="none"><a role="menuitem" class="nav-link{{t_course}}" href="{ROOT}/course/view.php?id=100">Course</a></li>
              <li class="nav-item" role="none"><a role="menuitem" class="nav-link" href="{ROOT}/user/index.php?id=100">Participants</a></li>
              <li class="nav-item" role="none"><a role="menuitem" class="nav-link{{t_grades}}" href="{ROOT}/grade/report/index.php?id=100">Grades</a></li>
              <li class="nav-item" role="none"><a role="menuitem" class="nav-link" href="#">Competencies</a></li>
            </ul>
          </nav>
        </div>"""


def page(name, body_id, body_class, title, main, *, nav="", crumbs="", tabs=False, active_tab="course", layout_wrap=True):
    navbar = NAVBAR.replace("{home}", " active" if nav == "home" else "").replace(
        "{dash}", " active" if nav == "dash" else "").replace("{courses}", " active" if nav == "courses" else "")
    crumb_html = (
        '<div id="page-navbar"><nav aria-label="Navigation bar"><ol class="breadcrumb">'
        + "".join(f'<li class="breadcrumb-item"><a href="#">{c}</a></li>' for c in crumbs.split("|") if c)
        + "</ol></nav></div>"
    ) if crumbs else ""
    tab_html = COURSE_TABS.replace("{t_course}", " active" if active_tab == "course" else "").replace(
        "{t_grades}", " active" if active_tab == "grades" else "") if tabs else ""
    header = f"""<header id="page-header" class="header-maxwidth d-print-none">
        <div class="w-100">{crumb_html}
          <div class="d-flex align-items-center"><div class="mr-auto"><div class="page-context-header"><div class="page-header-headings"><h1 class="h2">{title}</h1></div></div></div></div>
        </div>
      </header>""" if layout_wrap else ""
    html = f"""<!doctype html>
<html dir="ltr" lang="en">
<head><meta charset="utf-8"><title>{title} | UGVLE</title></head>
<body id="{body_id}" class="{body_class} chrome dir-ltr lang-en jsenabled">
<div id="page-wrapper">
  {navbar if layout_wrap else ""}
  <div id="page" class="container-fluid">
    <div id="topofscroll" class="main-inner">
      {header}
      {tab_html}
      <div id="page-content">
        <div id="region-main-box">
          <section id="region-main" aria-label="Content">
            <div role="main"><span id="maincontent"></span>
{main}
            </div>
          </section>
        </div>
      </div>
    </div>
  </div>
  <footer id="page-footer" class="footer-popover bg-white"></footer>
</div>
</body>
</html>
"""
    (OUT / f"{name}.html").write_text(html)


page("login", "page-login-index", "format-site path-login pagelayout-login", "Log in", """
<div class="login-wrapper"><div class="login-container">
  <div class="loginform">
    <h1 class="login-heading mb-4">Log in to UGVLE</h1>
    <form class="login-form" action="#" method="post" id="login">
      <div class="login-form-username form-group"><label for="username">Username</label><input type="text" name="username" id="username" class="form-control form-control-lg" autocomplete="username"></div>
      <div class="login-form-password form-group"><label for="password">Password</label><input type="password" name="password" id="password" class="form-control form-control-lg" autocomplete="current-password"></div>
      <div class="login-form-submit form-group"><button class="btn btn-primary btn-lg" type="submit" id="loginbtn">Log in</button></div>
      <div class="login-form-forgotpassword form-group"><a href="#">Lost password?</a></div>
    </form>
  </div>
  <div class="login-divider"></div>
  <p class="login-instructions">Cookies must be enabled in your browser.</p>
</div></div>""", layout_wrap=False)

page("home", "page-site-index", "format-site path-site pagelayout-frontpage", "UCSC undergraduate Virtual Learning Environment", """
<div class="course-content"><div class="sitetopic"><ul class="topics frontpage">
  <li id="section-1" class="section course-section main clearfix">
    <div class="course-section-header d-flex"></div>
    <div class="content" id="coursecontentcollapse1">
      <div class="my-3"><div class="summarytext"><div class="no-overflow">
        <p style="text-align:center"><strong>University of Colombo School of Computing</strong></p>
        <p style="text-align:center"><strong>Welcome to the Virtual Learning Environment for the UCSC Students 2026/2027</strong></p>
        <div class="editor-indent"><div class="editor-indent"><div class="editor-indent"><div class="editor-indent"><div class="editor-indent"><div class="editor-indent"><div class="editor-indent"><div class="editor-indent"><div class="editor-indent"><div class="editor-indent"><div class="editor-indent"><div class="editor-indent"><p style="text-align:right"><a href="#"><em><strong>UGVLE 2024</strong></em></a><br><a href="#"><em><strong>UGVLE 2025</strong></em></a></p></div></div></div></div></div></div></div></div></div></div></div></div>
      </div></div></div>
      <ul class="section m-0 p-0 img-text d-block" data-for="cmlist">
        <li class="activity activity-wrapper resource modtype_resource" id="module-901" data-for="cmitem" data-id="901"><div class="activity-item"><div class="activityiconcontainer content"><img class="activityicon" src="/fixtures/icons/f/pdf.svg" alt=""></div><div class="activityname"><a class="aalink" href="https://ugvle.ucsc.cmb.ac.lk/mod/resource/view.php?id=901"><span class="instancename">Undergraduate Academic Calendar<span class="accesshide"> File</span></span></a></div></div></li>
        <li class="activity activity-wrapper resource modtype_resource" id="module-902" data-for="cmitem" data-id="902"><div class="activity-item"><div class="activityiconcontainer content"><img class="activityicon" src="/fixtures/icons/f/pdf.svg" alt=""></div><div class="activityname"><a class="aalink" href="https://ugvle.ucsc.cmb.ac.lk/mod/resource/view.php?id=902"><span class="instancename">Undergraduate Lecture Time Table - Second Semester 2026<span class="accesshide"> File</span></span></a></div></div></li>
        <li class="activity activity-wrapper resource modtype_resource" id="module-903" data-for="cmitem" data-id="903"><div class="activity-item"><div class="activityiconcontainer content"><img class="activityicon" src="/fixtures/icons/f/pdf.svg" alt=""></div><div class="activityname"><a class="aalink" href="https://ugvle.ucsc.cmb.ac.lk/mod/resource/view.php?id=903"><span class="instancename">Undergraduate Examinations - Semester 1 Final Timetable<span class="accesshide"> File</span></span></a></div></div></li>
      </ul>
    </div>
  </li>
</ul></div></div>
<div id="frontpage-category-combo"><h2>Course categories</h2>
<div class="course_category_tree clearfix"><div class="content"><div class="subcategories">
  <div class="category with_children loaded"><div class="info"><h3 class="categoryname aabtn"><a href="#">SCS/IS/FoSC Combined</a></h3></div>
    <div class="content"><div class="subcategories">
      <div class="category with_children collapsed"><div class="info"><h3 class="categoryname aabtn"><a href="#">Year 2</a></h3></div></div>
      <div class="category with_children collapsed"><div class="info"><h3 class="categoryname aabtn"><a href="#">Year 3</a></h3></div></div>
      <div class="category with_children collapsed"><div class="info"><h3 class="categoryname aabtn"><a href="#">Year 4</a></h3></div></div>
    </div></div>
  </div>
  <div class="category with_children loaded"><div class="info"><h3 class="categoryname aabtn"><a href="#">PDC</a></h3></div>
    <div class="content"><div class="subcategories">
      <div class="category collapsed"><div class="info"><h3 class="categoryname aabtn"><a href="#">PDC Year 01</a></h3></div></div>
      <div class="category collapsed"><div class="info"><h3 class="categoryname aabtn"><a href="#">PDC Year 02</a></h3></div></div>
      <div class="category collapsed"><div class="info"><h3 class="categoryname aabtn"><a href="#">PDC Year 03 - Industry Readiness</a></h3></div></div>
    </div></div>
  </div>
</div></div></div></div>""", nav="home")

page("mycourses", "page-my-index", "limitedwidth format-site path-my pagelayout-mycourses", "My courses", """
<section class="block_myoverview block card mb-3" data-block="myoverview"><div class="card-body p-3"><div class="card-text content mt-3"><div id="block-myoverview" class="block-myoverview block-cards" data-region="myoverview">
  <div data-region="filter" class="d-flex align-items-center flex-wrap" aria-label="Course overview controls">
    <div class="dropdown mb-1 mr-1"><button class="btn btn-outline-secondary dropdown-toggle" type="button">All (except removed from view)</button></div>
    <div class="simplesearchform"><div class="input-group searchbar"><input type="text" class="form-control withclear rounded" placeholder="Search" aria-label="Search"></div></div>
    <div class="dropdown mb-1 mr-1 ml-auto"><button class="btn btn-outline-secondary dropdown-toggle" type="button">Sort by course name</button></div>
    <div class="dropdown mb-1"><button class="btn btn-outline-secondary dropdown-toggle" type="button">Card</button></div>
  </div>
  <div data-region="courses-view"><div class="card-deck dashboard-card-deck" role="list">
    <div class="card dashboard-card" role="listitem"><div class="card-img dashboard-card-img" style="background:hsl(210 70% 55%)"></div><div class="card-body pr-1 course-info-container"><span class="sr-only">Course name</span><a class="aalink coursename mr-2 mb-1" href="#">SCS2201 Data Structures and Algorithms III</a><div class="text-muted muted d-flex mb-1 flex-wrap">Computer Science · Year 2</div></div><div class="card-footer dashboard-card-footer"><div class="progress bg-white border"><div class="progress-bar bar" role="progressbar" style="width:62%"></div></div><small>62% complete</small></div></div>
    <div class="card dashboard-card" role="listitem"><div class="card-img dashboard-card-img" style="background:hsl(150 60% 45%)"></div><div class="card-body pr-1 course-info-container"><a class="aalink coursename mr-2 mb-1" href="#">SCS2202 Group Project I</a><div class="text-muted muted d-flex mb-1 flex-wrap">Computer Science · Year 2</div></div><div class="card-footer dashboard-card-footer"><div class="progress bg-white border"><div class="progress-bar bar" role="progressbar" style="width:35%"></div></div><small>35% complete</small></div></div>
    <div class="card dashboard-card" role="listitem"><div class="card-img dashboard-card-img" style="background:hsl(20 75% 55%)"></div><div class="card-body pr-1 course-info-container"><a class="aalink coursename mr-2 mb-1" href="#">SCS2203 Software Engineering II</a><div class="text-muted muted d-flex mb-1 flex-wrap">Computer Science · Year 2</div></div><div class="card-footer dashboard-card-footer"><div class="progress bg-white border"><div class="progress-bar bar" role="progressbar" style="width:80%"></div></div><small>80% complete</small></div></div>
  </div></div>
</div></div></div></section>""", nav="courses")

days = []
for week in range(5):
    cells = []
    for dow in range(7):
        n = week * 7 + dow - 0
        if n < 1 or n > 31:
            cells.append('<td class="dayblank">&nbsp;</td>')
            continue
        cls = ["day", "text-sm-center", "text-md-left", "clickable"]
        if dow >= 5:
            cls.append("weekend")
        if n == 10:
            cls.append("today")
        events = ""
        if n in (12, 17, 23):
            events = '<div data-region="day-content"><ul><li data-region="event-item"><a data-action="view-event" href="#" class="calendar_event_course"><span class="eventname">Assignment due</span></a></li></ul></div>'
        cells.append(f'<td class="{" ".join(cls)}" data-region="day"><span class="day-number-circle"><span class="day-number">{n}</span></span>{events}</td>')
    days.append("<tr data-region=\"month-view-week\">" + "".join(cells) + "</tr>")
page("calendar", "page-calendar-view", "format-site path-calendar pagelayout-standard", "Calendar", f"""
<div class="heightcontainer"><div class="maincalendar"><div class="calendarwrapper" data-region="calendar">
  <div class="header d-flex flex-wrap p-1"><select class="custom-select cal_courses_flt" aria-label="Course"><option>All courses</option></select><button class="btn btn-primary float-sm-right float-right ml-auto">New event</button></div>
  <div class="calendar-controls">
    <a class="arrow_link previous" href="#">◄ November</a>
    <h2 class="current mx-auto">December 2026</h2>
    <a class="arrow_link next" href="#">January ►</a>
  </div>
  <table class="calendarmonth calendartable mb-0">
    <thead><tr>{"".join(f'<th class="header text-xs-center" scope="col">{d}</th>' for d in ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"])}</tr></thead>
    <tbody>{"".join(days)}</tbody>
  </table>
</div></div></div>""")

page("messages", "page-message-index", "format-site path-message pagelayout-mydashboard", "Messages", """
<div class="message-app main" data-region="message-drawer"><div class="d-flex" style="height:420px">
  <div class="panel-header-container border-right" style="width:320px">
    <div class="p-2"><div class="input-group simplesearchform"><input type="text" class="form-control" placeholder="Search" aria-label="Search"></div></div>
    <div class="section"><div class="card-header" data-region="toggle"><strong>Starred</strong> <span class="badge badge-primary badge-pill">1</span></div>
      <div class="list-group">
        <a class="list-group-item list-group-item-action active" href="#"><strong>Group Project I</strong><br><small class="text-muted">Meeting moved to Friday</small></a>
        <a class="list-group-item list-group-item-action" href="#"><strong>Course coordinator</strong><br><small class="text-muted">Please check the new deadline</small></a>
      </div>
    </div>
  </div>
  <div class="flex-grow-1 d-flex flex-column">
    <div class="p-3 flex-grow-1">
      <div class="message clickable received p-2 mb-2 rounded" style="max-width:60%">Meeting moved to Friday 10 am.</div>
      <div class="message clickable send p-2 mb-2 rounded ml-auto" style="max-width:60%">Thanks, see you then.</div>
    </div>
    <div class="footer-container border-top p-2"><textarea class="form-control" data-region="send-message-txt" rows="2" aria-label="Write a message"></textarea></div>
  </div>
</div></div>""")

page("forum", "page-mod-forum-view", "format-topics path-mod path-mod-forum pagelayout-incourse cmid-11", "Announcements", """
<div class="activity-header" data-for="page-activity-header"><div class="activity-description">General news and announcements.</div></div>
<div class="tertiary-navigation"><div class="simplesearchform"><div class="input-group"><input type="text" class="form-control" placeholder="Search forums" aria-label="Search forums"><div class="input-group-append"><button class="btn btn-submit">Go</button></div></div></div></div>
<table class="table discussion-list generaltable">
  <thead><tr><th scope="col">Discussion</th><th scope="col">Started by</th><th scope="col">Last post</th><th scope="col">Replies</th></tr></thead>
  <tbody>
    <tr class="discussion" data-region="discussion-list-item"><th class="topic p-0 align-middle" scope="row"><a href="#">Assignment 2 deadline extended</a> <span class="badge badge-danger rounded">Pinned</span></th><td class="author align-middle">Course coordinator</td><td class="lastpost">Wed, 9 Dec</td><td>4</td></tr>
    <tr class="discussion" data-region="discussion-list-item"><th class="topic p-0 align-middle" scope="row"><a href="#">Lab session moved to Hall B</a></th><td class="author align-middle">Lecturer</td><td class="lastpost">Mon, 7 Dec</td><td>0</td></tr>
  </tbody>
</table>""", crumbs="SCS2201|General|Announcements")

page("grades", "page-grade-report-overview-index", "format-site path-grade path-grade-report path-grade-report-overview pagelayout-standard", "Grades", """
<table class="flexible table table-striped table-hover boxaligncenter generaltable" id="overview-grade">
  <thead><tr><th class="header c0" scope="col">Course name</th><th class="header c1 lastcol" scope="col">Grade</th></tr></thead>
  <tbody>
    <tr><td class="cell c0"><a href="#">SCS2201 Data Structures and Algorithms III</a></td><td class="cell c1 lastcol">78.50</td></tr>
    <tr><td class="cell c0"><a href="#">SCS2202 Group Project I</a></td><td class="cell c1 lastcol">-</td></tr>
    <tr><td class="cell c0"><a href="#">SCS2203 Software Engineering II</a></td><td class="cell c1 lastcol">84.00</td></tr>
    <tr class="emptyrow"><td class="cell c0"></td><td class="cell c1 lastcol"></td></tr>
  </tbody>
</table>""")

page("profile", "page-user-profile", "format-site path-user pagelayout-mypublic", "Sample Student", """
<div class="userprofile"><div class="profile_tree">
  <section class="node_category card d-inline-block w-100 mb-3"><div class="card-body"><h3 class="lead">User details</h3><ul><li class="contentnode"><dl><dt>Email address</dt><dd>student@example.com</dd></dl></li><li class="contentnode"><dl><dt>Timezone</dt><dd>Asia/Colombo</dd></dl></li></ul></div></section>
  <section class="node_category card d-inline-block w-100 mb-3"><div class="card-body"><h3 class="lead">Course details</h3><ul><li class="contentnode"><dl><dt>Course profiles</dt><dd><a href="#">SCS2201</a>, <a href="#">SCS2203</a></dd></dl></li></ul></div></section>
  <section class="node_category card d-inline-block w-100 mb-3"><div class="card-body"><h3 class="lead">Login activity</h3><ul><li class="contentnode"><dl><dt>First access to site</dt><dd>Monday, 3 March 2025</dd></dl></li></ul></div></section>
</div></div>""")

print("fixtures written")
