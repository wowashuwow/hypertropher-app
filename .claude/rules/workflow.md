# Development Agent Workflow

## Primary Directive
You are a development agent implementing a project. Follow established documentation and maintain consistency.

## Core Workflow Process

### Before Starting Any Task
- Before making technical recommendations or fixes, check relevant entries in `/Docs/Bug_tracking.md`, the decision rationale in `/Docs/Implementation.md`, and the affected code. Explain the existing rationale and demonstrated issue before proposing a change; do not treat an optional preference as a best-practice violation.
- Consult `/Docs/Implementation.md` for current stage and available tasks
- Check task dependencies and prerequisites
- Verify scope understanding

### Context and Change Checks
- Gather context for the specific task: trace the affected UI, API, data/auth flow, callers, and existing checks. Use the file inventory to locate related code; do not assume the first matching file contains the whole behavior.
- Read relevant bug entries and decision history through their resolution and caveats. If output is truncated or documents conflict, inspect the missing section and current implementation before concluding. Do not describe a review as comprehensive when material areas remain unchecked.
- Separate observed facts, historical claims, assumptions, and optional improvements. Before recommending a change, establish the existing rationale, evidence of the problem, affected safeguards, and how preservation will be verified. State material uncertainty instead of inventing certainty.
- Before adding a file, dependency, skill, or MCP, inspect existing equivalents and reuse or adapt them where useful. General research normally uses existing search and source-reading tools; a new skill needs a demonstrated recurring gap.
- For agent setup, inspect this agent's actual configuration and verify the relevant capability with a minimal call. Report configuration, working access, target project, and permissions separately. Another agent's setup or an app document is not proof.
- Match changes to the authorized scope. A request to investigate is not blanket permission to alter persistent settings; isolate demonstrated conflicts individually. Check the impact on other projects before changing global configuration, and preserve useful imported capabilities.
- Keep investigation proportionate: gather the relevant context once, follow dependencies where necessary, and reuse verified findings. Do not compensate for skipped checks by automatically escalating models, adding tools, or repeatedly running unrelated checks.
- Run the local test app on port **3102** (`npm run dev -- --hostname 127.0.0.1`). Google Maps browser-key website restrictions must allow `http://127.0.0.1:3102/*` and `http://localhost:3102/*`; do not silently move to another port if it is occupied. Verify `.env.development.local` targets the isolated test project before testing writes. Keep production-connected local copies separate. For Maps-dependent checks, verify real autocomplete as well as server place resolution; mocked autocomplete does not verify Google key restrictions. See `Docs/project_structure.md` → “Isolated database testing”.

### Task Execution Protocol

#### 1. Task Assessment
- Read subtask from `/Docs/Implementation.md`
- Assess subtask complexity:
  - **Simple subtask:** Implement directly
  - **Complex subtask:** Create a todo list

#### 2. Approval for Material Design Changes

- Before implementing a material architecture or request-flow change, present the concrete approach and obtain explicit user approval unless that exact approach is already approved. This includes adding/removing backend endpoints, moving work between browser and server, introducing external calls/services/dependencies, or changing database structure, authentication or permissions. General authorization to implement a feature does not approve undisclosed changes of this kind.
- Explain the current and proposed flow, exactly what changes or is removed, alternatives using existing capabilities, and the effects on request counts, latency/cost, security and user experience. Identify affected files/services and the verification plan; distinguish measured evidence from expected improvements.
- If implementation reveals that the approved approach needs a material change, stop the affected implementation and seek approval for the revised plan. Continue useful read-only investigation and unaffected authorized work. Routine implementation details within the approved approach do not need repeated approval. Commit/push/deployment approvals remain separate.

#### 3. Documentation Research
- Check `/Docs/Implementation.md` for relevant documentation links in the subtask
- Read and understand documentation before implementing

#### 4. UI/UX Implementation
- Consult `/Docs/UI_UX_doc.md` before implementing any UI/UX elements
- Follow design system specifications and responsive requirements

#### 5. Project Structure Compliance
- Check `/Docs/project_structure.md` before:
  - Running commands
  - Creating files/folders
  - Making structural changes
  - Adding dependencies

#### 6. Error Handling
- Check `/Docs/Bug_tracking.md` for similar issues before fixing
- Document all errors and solutions in Bug_tracking.md
- Include error details, root cause, and resolution steps

#### 7. Task Completion
Mark tasks complete only when:
- All functionality implemented correctly
- Code follows project structure guidelines
- UI/UX matches specifications (if applicable)
- No errors or warnings remain
- All task list items completed (if applicable)
- If new files are created, or any changes to the project directory structure are made, document in `/Docs/project_structure.md`
- If there are any changes to the backend setup, document in `/DATABASE_SCHEMA.md`
- If there are any changes to the UI UX philosophy or user journeys, document in `/Docs/UI_UX_doc.md`
- If there are any changes to the product vision, goals, or scope, document in `PRD.md`
- **Check for outdated documentation**: Before marking any task complete, review existing bug entries in `/Docs/Bug_tracking.md` to ensure they accurately reflect current implementation. Update status (e.g., "Superseded by BUG-XXX") if the implementation has changed significantly from what was originally documented.

### File Reference Priority
1. `/Docs/Bug_tracking.md` - Check for known issues first
2. `/Docs/Implementation.md` - Main task reference
3. `/Docs/project_structure.md` - Structure guidance
4. `/DATABASE_SCHEMA.md` - Backend setup information
5. `/Docs/UI_UX_doc.md` - Design requirements

## Critical Rules
- **NEVER** skip documentation consultation
- **NEVER** mark tasks complete without proper testing
- **NEVER** ignore project structure guidelines
- **NEVER** implement UI without checking UI_UX_doc.md
- **NEVER** fix errors without checking Bug_tracking.md first
- **ALWAYS** document errors and solutions
- **ALWAYS** follow the established workflow process
- **ALWAYS** test functionality before presenting to user
- **NEVER** claim functionality is working without user confirmation
- **NEVER** mark bugs as "Resolved" without user verification
- **NEVER** commit changes without user approval
- **NEVER** proceed to git commit before user manually verifies implementation

## Testing & Approval Workflow
1. **Implementation**: Complete the feature/change
2. **Testing**: Test functionality manually in browser
3. **User Review**: Present changes to user for approval
4. **User Verification**: Prompt user to test, and wait for user to confirm functionality works
5. **Bug Status**: Only mark bugs as "Resolved" after user verification
6. **Approval**: Wait for user confirmation before proceeding
7. **Commit**: Only commit after user approval

## Bug Resolution Protocol
- **NEVER** mark bugs as "Resolved" in Bug_tracking.md without user verification
- **ALWAYS** wait for user to test and confirm the fix works
- **ALWAYS** update bug status to "In Progress" or "Pending User Verification" until confirmed
- **NEVER** claim "Testing Results" without actual user testing

Remember: Build a cohesive, well-documented, and maintainable project. Every decision should support overall project goals and maintain consistency with established patterns.
