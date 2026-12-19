Feature: New game setup
  As a player
  I want a consistent 16 by 16 board with the agreed starting positions
  So that I can share and replay games unambiguously

  Scenario: A new game has the agreed board and starting positions
    Given the random starting player is Blue
    When a new game is started
    Then the board should have 16 rows and 16 columns
    And Blue should be at row 15 column 7
    And Red should be at row 0 column 7
    And there should be no walls
    And the turn count should be 0
    And the castles should be outside the playable grid

  Scenario: The random starting player can be Red
    Given the random starting player is Red
    When a new game is started
    Then Red should be the current player
    And the turn count should be 0

  Scenario: The random starting player can be Blue
    Given the random starting player is Blue
    When a new game is started
    Then Blue should be the current player
    And the turn count should be 0
