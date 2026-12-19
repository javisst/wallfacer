Feature: Help overlay
  As a player
  I want concise instructions available from the game
  So that I can understand movement, building, and victory

  Scenario: Open and close the instruction overlay
    Given a valid game with Blue at row 15 column 7 and Red at row 0 column 7
    And there are no walls
    And Blue is the current player
    When the help button is clicked
    Then the instruction overlay should be visible
    And it should explain movement and wall building
    When the close help button is clicked
    Then the instruction overlay should not be visible
