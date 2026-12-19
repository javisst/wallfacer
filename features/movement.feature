Feature: Movement
  As the current player
  I want to move one orthogonal step per turn
  So that I can approach the opponent's home row

  Scenario Outline: Moving one orthogonal step
    Given a valid game with Blue at row 3 column 3 and Red at row 4 column 4
    And there are no walls
    And Blue is the current player
    When Blue moves <direction>
    Then Blue should be at row <row> column <column>
    And Red should be at row 4 column 4
    And Red should be the current player
    And the turn count should be 1

    Examples:
      | direction | row | column |
      | north     | 2   | 3      |
      | south     | 4   | 3      |
      | east      | 3   | 4      |
      | west      | 3   | 2      |

  Scenario: A wall blocks movement
    Given a valid game with Blue at row 3 column 3 and Red at row 4 column 4
    And there is a Blue wall at row 2 column 3
    And Blue is the current player
    When Blue attempts to move north
    Then Blue should be at row 3 column 3
    And Red should be at row 4 column 4
    And Blue should remain the current player
    And the turn count should be 0

  Scenario: Movement does not wrap around an edge
    Given a valid game with Blue at row 7 column 3 and Red at row 0 column 3
    And there are no walls
    And Blue is the current player
    When Blue attempts to move south
    Then Blue should be at row 7 column 3
    And Blue should remain the current player
    And the turn count should be 0

  Scenario: Players may share a cell
    Given a valid game with Blue at row 3 column 2 and Red at row 3 column 3
    And there are no walls
    And Blue is the current player
    When Blue moves east
    Then Blue should be at row 3 column 3
    And Red should be at row 3 column 3
    And Red should be the current player
    And the turn count should be 1

  Scenario: Moving through the middle keeps directions consistent
    Given a valid game with Blue at row 4 column 3 and Red at row 3 column 3
    And there are no walls
    And Blue is the current player
    When Blue moves north
    Then Blue should be at row 3 column 3
    And Red should be at row 3 column 3
    And Red should be the current player
    And the turn count should be 1
    When Red moves south
    Then Red should be at row 4 column 3
    And Blue should be at row 3 column 3
    And Blue should be the current player
    And the turn count should be 2
