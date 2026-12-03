# Spec Delta

## ADDED Requirements

### Requirement: Slice 2 switches safely between complete and incomplete content
The root route SHALL select the shell only when the content loader reports a valid dataset and SHALL render the S0 setup state for missing or incomplete content without navigation or an uncaught error.

#### Scenario: Missing content shows setup instructions
- **GIVEN** `CONTENT_DIR` points to a missing directory
- **WHEN** the production root route is opened
- **THEN** the response is successful, the S0 heading and three README-directed setup steps are visible, and no navigation landmark is rendered

#### Scenario: Valid fixture shows the shell
- **GIVEN** `CONTENT_DIR=content/fixture`
- **WHEN** the production root route is opened
- **THEN** the shell is rendered and the app does not show the S0 missing-content message
