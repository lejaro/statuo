MUST-HAVE(MVP)

US-1
Role            Admin
Story           As an admin, I can create and disable accounts and assign role
Done when       New user can log in with the role I gave them

US-2
Role            Everyone
Story           I can log in and log out
Done when       Wrong password is rejected; logged-out users cannot see tickets

US-3
Role            Requester
Story           As a requester, I can create tickets with title, description,
                category, and priority
Done when       Title and description are required; status starts as open

US-4
Role            Requester
Story           As a requester, I can see my tickets and their status
Done when       I never see other people's tickets

US-5
Role            Requester
Story           As a requester, I can comment on my own tickets
Done when       Comment appears on the ticket with my name and time

US-6
Role            Agent
Story           As an agent, I can see all tickets and filter by status or
                priority
Done when       Filters work and can be combined

US-7
Role            Agent
Story           As an agent, I can assign a ticket to myself and change its
                status
Done when       Only allowed status changes work (see 03-ticket-lifecycle.md)

US-8
Role            Agent
Story           As an agent, I can comment on any ticket
Done when       Comment appears on the ticket with my name and time



SHOULD-HAVE

US-9
Role            Admin
Story           As an admin, I can reassign a ticket to another agent
Done when       Assignee changes and shows on the ticket

US-10
Role            Admin
Story           As an admin, I can see a dashboard with tickets by status and
                average resolution time
Done when       Numbers match the data in the database

US-11
Role            Agent / Admin
Story           As an agent or admin, I can search tickets and page through
                results
Done when       Search by title works; 10 tickets per page

US-12
Role            Requester
Story           As a requester, I can confirm a resolved ticket (close it) or
                reopen it
Done when       Status changes to closed, or back to in progress