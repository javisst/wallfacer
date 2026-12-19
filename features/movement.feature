Feature: Movement
  As the current player
  I want to move one orthogonal step per turn
  So that I can approach the opponent's home row

  Scenario Outline: Moving one orthogonal step
    Given a valid game with Blue at row 7 column 7 and Red at row 8 column 8
    And there are no walls
    And Blue is the current player
    When Blue moves <direction>
    Then Blue should be at row <row> column <column>
    And Red should be at row 8 column 8
    And Red should be the current player
    And the turn count should be 1

    Examples:
      | direction | row | column |
      | north     | 6   | 7      |
      | south     | 8   | 7      |
      | east      | 7   | 8      |
      | west      | 7   | 6      |

  Scenario: A wall blocks movement
    Given a valid game with Blue at row 7 column 7 and Red at row 8 column 8
    And there is a Blue wall at row 6 column 7
    And Blue is the current player
    When Blue attempts to move north
    Then Blue should be at row 7 column 7
    And Red should be at row 8 column 8
    And Blue should remain the current player
    And the turn count should be 0

  Scenario: Movement does not wrap around an edge
    Given a valid game with Blue at row 15 column 7 and Red at row 0 column 7
    And there are no walls
    And Blue is the current player
    When Blue attempts to move south
    Then Blue should be at row 15 column 7
    And Blue should remain the current player
    And the turn count should be 0

  Scenario: Players may share a cell
    Given a valid game with Blue at row 7 column 6 and Red at row 7 column 7
    And there are no walls
    And Blue is the current player
    When Blue moves east
    Then Blue should be at row 7 column 7
    And Red should be at row 7 column 7
    And Red should be the current player
    And the turn count should be 1
