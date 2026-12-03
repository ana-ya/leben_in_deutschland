# Spec Delta

## ADDED Requirements

### Requirement: Slice 2 provides a usable shared shell
The application SHALL provide the shared four-destination shell and app-language behavior for a valid synthetic dataset while keeping the URL independent of the selected language.

#### Scenario: Fixture opens in the shell
- **GIVEN** the synthetic fixture is configured
- **WHEN** the root route is opened
- **THEN** the page shows the Start heading and exactly the four destinations Start, Topics, Progress and Settings in the main navigation

#### Scenario: Responsive navigation switches at the desktop breakpoint
- **GIVEN** the Start destination is open
- **WHEN** the viewport is below 1024 px, respectively at or above 1024 px
- **THEN** the fixed 64 px TabBar, respectively the 256 px SideNav, is visible and the other navigation form is hidden

#### Scenario: Language switch preserves the route
- **GIVEN** the shell is open in German
- **WHEN** the learner chooses English in the language dialog
- **THEN** the UI language and `html[lang]` become English, focus returns to the language button, and the URL is unchanged
