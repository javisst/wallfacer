Feature: Path-preserving wall building
  As a player
  I want invalid wall builds to be rejected
  So that every shared game state leaves both players a route to victory

  Scenario: A build cannot seal Blue inside a region
    Given a valid game with Blue at row 3 column 3 and Red at row 0 column 7
    And there is a Blue wall at row 3 column 2
    And there is a Blue wall at row 3 column 4
    And there is a Blue wall at row 4 column 3
    And Red is the current player
    When Red attempts to build a wall at row 2 column 3
    Then there should be no wall at row 2 column 3
    And Red should remain the current player
    And the action history should not change

  Scenario: A build cannot seal Red inside a region
    Given a valid game with Blue at row 7 column 0 and Red at row 3 column 3
    And there is a Blue wall at row 2 column 3
    And there is a Blue wall at row 3 column 2
    And there is a Blue wall at row 3 column 4
    And Blue is the current player
    When Blue attempts to build a wall at row 4 column 3
    Then there should be no wall at row 4 column 3
    And Blue should remain the current player
    And the action history should not change

  Scenario: Characters do not obstruct pathfinding
    Given a valid game with Blue at row 3 column 3 and Red at row 3 column 4
    And there is a Blue wall at row 2 column 3
    And there is a Blue wall at row 3 column 2
    And there is a Blue wall at row 4 column 3
    And Blue is the current player
    When Blue clicks row 5 column 5 to build a wall
    Then there should be a Blue wall at row 5 column 5
    And Blue should still have a path to row 0
    And Red should be the current player

  Scenario: A build that preserves both paths is accepted
    Given a valid game with Blue at row 7 column 3 and Red at row 0 column 3
    And there are no walls
    And Blue is the current player
    When Blue clicks row 3 column 3 to build a wall
    Then Blue should still have a path to row 0
    And Red should still have a path to row 7
    And there should be a Blue wall at row 3 column 3
