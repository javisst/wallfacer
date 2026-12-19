Feature: Victory
  As a player
  I want to win by entering any cell of the opponent's home row
  So that reaching the enemy side ends the game

  Scenario Outline: Blue wins on any cell of Red's home row
    Given a valid game with Blue at row 1 column <column> and Red at row 4 column 4
    And there are no walls
    And Blue is the current player
    When Blue moves north
    Then Blue should be at row 0 column <column>
    And the game should be won by Blue
    And the game should be over

    Examples:
      | column |
      | 0      |
      | 3      |
      | 7      |

  Scenario: Red wins on any cell of Blue's home row
    Given a valid game with Blue at row 3 column 3 and Red at row 6 column 3
    And there are no walls
    And Red is the current player
    When Red moves south
    Then Red should be at row 7 column 3
    And the game should be won by Red
    And the game should be over

  Scenario: No actions are allowed after the game ends
    Given Blue has won the game
    When Red attempts to move south
    And Red attempts to build a wall at row 3 column 3
    Then the game should be won by Blue
    And there should be no wall at row 3 column 3
    And the action history should not change
