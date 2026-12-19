Feature: Wall building
  As the current player
  I want to build one colored wall by clicking a cell
  So that I can delay my opponent and create labyrinths

  Scenario: Building a wall consumes exactly one turn
    Given a valid game with Blue at row 15 column 7 and Red at row 0 column 7
    And there are no walls
    And Blue is the current player
    When Blue clicks row 7 column 7 to build a wall
    Then there should be a Blue wall at row 7 column 7
    And Red should be the current player
    And the turn count should be 1
    And the action history should contain Blue building a wall at row 7 column 7

  Scenario: The wall uses the current player's color
    Given a valid game with Blue at row 15 column 7 and Red at row 0 column 7
    And there are no walls
    And Red is the current player
    When Red clicks row 7 column 7 to build a wall
    Then there should be a Red wall at row 7 column 7
    And Blue should be the current player
    And the turn count should be 1

  Scenario Outline: A character's cell cannot receive a wall
    Given a valid game with Blue at row 15 column 7 and Red at row 0 column 7
    And there are no walls
    And Blue is the current player
    When Blue attempts to build a wall at row <row> column <column>
    Then there should be no wall at row <row> column <column>
    And Blue should remain the current player
    And the turn count should be 0

    Examples:
      | row | column |
      | 15  | 7      |
      | 0   | 7      |

  Scenario: An existing wall cannot be replaced
    Given a valid game with Blue at row 15 column 7 and Red at row 0 column 7
    And there is a Red wall at row 7 column 7
    And Blue is the current player
    When Blue attempts to build a wall at row 7 column 7
    Then there should be a Red wall at row 7 column 7
    And Blue should remain the current player
    And the turn count should be 0

  Scenario: A home-row cell can receive a wall
    Given a valid game with Blue at row 15 column 7 and Red at row 0 column 7
    And there are no walls
    And Blue is the current player
    When Blue clicks row 0 column 10 to build a wall
    Then there should be a Blue wall at row 0 column 10
    And Red should be the current player
    And the turn count should be 1

  Scenario: A player cannot take a second action in the same turn
    Given a valid game with Blue at row 15 column 7 and Red at row 0 column 7
    And there are no walls
    And Blue is the current player
    When Blue clicks row 7 column 7 to build a wall
    And Blue attempts to build a wall at row 7 column 8
    Then there should be a Blue wall at row 7 column 7
    And there should be no wall at row 7 column 8
    And Red should be the current player
    And the turn count should be 1
