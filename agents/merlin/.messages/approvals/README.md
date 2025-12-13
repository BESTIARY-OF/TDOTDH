Approvals: Governance for Destructive Actions
===========================================

Purpose
- This folder stores signed, auditable approvals required to perform
  destructive or high-impact operations in the Merlin workspace (e.g.:
  deleting agent nuclei, renaming agent folders, rewriting Git history).

Procedure
1. Prepare an approval file using the `approve-*.md` template in this folder.
2. Commit the approval file to the repository.
3. The supervisor or management scripts will detect the approval and may
   proceed with the requested action.

Approval file requirements
- Filename format: `approve-<action>-<YYYYMMDD>-<who>.md`
- Required fields: `action`, `target`, `approver`, `date`, and a short
  statement of intent. Optionally include a GPG/PKI signature block.

Note
- Placing an approval file in this folder is an auditable act and will be
  used by automation as the trigger to perform the approved destructive task.
